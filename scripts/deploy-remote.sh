#!/usr/bin/env bash
set -euo pipefail

# Docker VPS Variant (for full KVM VPS hosts where Docker Engine daemon runs).
# Note: Unprivileged sandboxes like Altare Sandbox cannot start dockerd, so the
# live course workflows use scripts/deploy-node-release.sh (atomic Node symlink releases)
# while CI still builds, scans (Trivy), and pushes the Docker image to GHCR.
#
# Idempotent deploy script executed on a Docker-enabled VPS via SSH.
# Automatically rolls back to the previous image tag if the healthcheck fails.
#
# Required env vars:
#   IMAGE_NAME     e.g. ghcr.io/<owner>/<repo>
#   IMAGE_TAG      immutable tag (sha-xxxxxxx or v1.2.0)
#   CONTAINER_NAME e.g. sprout-up-prod or sprout-up-staging
#   HOST_PORT      e.g. 26436 (prod) or 26435 (staging)
#   BIND_HOST      e.g. 0.0.0.0 (prod) or 127.0.0.1 (staging)
#   APP_ENV        e.g. production or staging

: "${IMAGE_NAME:?IMAGE_NAME is required}"
: "${IMAGE_TAG:?IMAGE_TAG is required}"
: "${CONTAINER_NAME:?CONTAINER_NAME is required}"
: "${HOST_PORT:?HOST_PORT is required}"
: "${BIND_HOST:=0.0.0.0}"
: "${APP_ENV:=production}"

NEW_IMAGE="${IMAGE_NAME}:${IMAGE_TAG}"
STATE_FILE="/opt/sprout-up/${CONTAINER_NAME}.previous_image"
mkdir -p /opt/sprout-up

# Log in temporarily if GHCR credentials were provided (works for private packages too).
if [[ -n "${GHCR_USER:-}" && -n "${GHCR_TOKEN:-}" ]]; then
  printf '%s' "${GHCR_TOKEN}" | docker login ghcr.io -u "${GHCR_USER}" --password-stdin >/dev/null
  trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
fi

# Save currently running image so we can roll back if the new one fails healthcheck.
PREV_IMAGE=""
if docker inspect "${CONTAINER_NAME}" >/dev/null 2>&1; then
  PREV_IMAGE="$(docker inspect --format '{{.Config.Image}}' "${CONTAINER_NAME}")"
  if [[ -n "${PREV_IMAGE}" ]]; then
    echo "${PREV_IMAGE}" > "${STATE_FILE}"
  fi
fi

echo "==> Pulling ${NEW_IMAGE} ..."
docker pull "${NEW_IMAGE}"

run_container() {
  local img="$1"

  # APP_VERSION and GIT_SHA are baked into each immutable image at build time,
  # so rolling back to an older image automatically restores its true version & SHA.
  docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
  docker run -d \
    --name "${CONTAINER_NAME}" \
    --restart unless-stopped \
    --read-only \
    --tmpfs /tmp \
    --security-opt no-new-privileges:true \
    -p "${BIND_HOST}:${HOST_PORT}:3000" \
    -e NODE_ENV=production \
    -e PORT=3000 \
    -e APP_ENV="${APP_ENV}" \
    "${img}" >/dev/null
}

wait_for_health() {
  local url="http://127.0.0.1:${HOST_PORT}/health"
  for attempt in $(seq 1 15); do
    if curl -fsS "${url}" | grep -q '"status":"ok"'; then
      echo "==> Healthcheck passed on attempt ${attempt}: ${url}"
      curl -fsS "${url}"
      echo ""
      return 0
    fi
    sleep 2
  done
  return 1
}

echo "==> Starting ${CONTAINER_NAME} on ${BIND_HOST}:${HOST_PORT} ..."
run_container "${NEW_IMAGE}"

if ! wait_for_health; then
  echo "!! Healthcheck FAILED for ${NEW_IMAGE}."
  docker logs --tail 50 "${CONTAINER_NAME}" || true

  if [[ -n "${PREV_IMAGE}" && "${PREV_IMAGE}" != "${NEW_IMAGE}" ]]; then
    echo "==> Auto-rolling back to previous image: ${PREV_IMAGE}"
    run_container "${PREV_IMAGE}"
    wait_for_health || echo "!! Rollback healthcheck also failed!"
  fi
  exit 1
fi

echo "==> Deployment complete! ${CONTAINER_NAME} is running ${NEW_IMAGE}."
docker image prune -f >/dev/null 2>&1 || true
