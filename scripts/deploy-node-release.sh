#!/usr/bin/env bash
set -euo pipefail

# Atomic symlink release deployer for Node.js apps over SSH (no Docker daemon required).
# Designed for Altare Sandbox (Debian 13, Node 20, unprivileged container):
#   - Staging:    http://nl-ams05.altare.global:28816
#   - Production: http://nl-ams05.altare.global:26436
#
# Layout under /opt/sprout-up/<env>/:
#   releases/<tag>/   Immutable extracted app + node_modules + .env.release
#   current -> ...    Active release symlink
#   previous -> ...   Previous release symlink for instant rollback
#   app.pid           Running Node PID
#   app.log           Stdout/stderr log file
#
# Usage:
#   deploy-node-release.sh deploy   <env> <tag> <port> <tarball_path>
#   deploy-node-release.sh rollback <env> <tag> <port>

MODE="${1:-}"
APP_ENV="${2:-}"
RELEASE_TAG="${3:-}"
HOST_PORT="${4:-}"
TARBALL_PATH="${5:-}"

if [[ -z "${MODE}" || -z "${APP_ENV}" || -z "${RELEASE_TAG}" || -z "${HOST_PORT}" ]]; then
  echo "Usage:"
  echo "  $0 deploy   <staging|production> <tag> <port> <tarball_path>"
  echo "  $0 rollback <staging|production> <tag> <port>"
  exit 1
fi

if [[ ! "${APP_ENV}" =~ ^(staging|production)$ ]]; then
  echo "Invalid environment: ${APP_ENV} (expected staging or production)"
  exit 1
fi

if [[ ! "${RELEASE_TAG}" =~ ^[a-zA-Z0-9._-]+$ ]]; then
  echo "Invalid release tag: ${RELEASE_TAG}"
  exit 1
fi

if [[ ! "${HOST_PORT}" =~ ^[0-9]+$ ]]; then
  echo "Invalid port: ${HOST_PORT}"
  exit 1
fi

BASE_DIR="/opt/sprout-up/${APP_ENV}"
RELEASES_DIR="${BASE_DIR}/releases"
CURRENT_LINK="${BASE_DIR}/current"
PREVIOUS_LINK="${BASE_DIR}/previous"
PID_FILE="${BASE_DIR}/app.pid"
LOG_FILE="${BASE_DIR}/app.log"
TARGET_DIR="${RELEASES_DIR}/${RELEASE_TAG}"

mkdir -p "${RELEASES_DIR}"

stop_app() {
  if [[ -f "${PID_FILE}" ]]; then
    local old_pid
    old_pid="$(cat "${PID_FILE}" || true)"
    if [[ -n "${old_pid}" ]] && kill -0 "${old_pid}" 2>/dev/null; then
      echo "==> Stopping previous Node process (PID ${old_pid})..."
      kill -TERM "${old_pid}" 2>/dev/null || true
      for _ in $(seq 1 10); do
        if ! kill -0 "${old_pid}" 2>/dev/null; then
          break
        fi
        sleep 1
      done
      if kill -0 "${old_pid}" 2>/dev/null; then
        echo "==> Force-killing stuck PID ${old_pid}..."
        kill -KILL "${old_pid}" 2>/dev/null || true
      fi
    fi
    rm -f "${PID_FILE}"
  fi
}

start_from_dir() {
  local dir="$1"
  local app_version="${RELEASE_TAG}"
  local git_sha="unknown"

  if [[ -f "${dir}/.env.release" ]]; then
    # shellcheck disable=SC1090
    source "${dir}/.env.release"
    app_version="${APP_VERSION:-${app_version}}"
    git_sha="${GIT_SHA:-${git_sha}}"
  fi

  stop_app

  echo "==> Starting ${APP_ENV} from ${dir} on port ${HOST_PORT} (version=${app_version}, sha=${git_sha})..."
  cd "${dir}"
  NODE_ENV=production \
  PORT="${HOST_PORT}" \
  APP_ENV="${APP_ENV}" \
  APP_VERSION="${app_version}" \
  GIT_SHA="${git_sha}" \
  setsid nohup node dist/server.js </dev/null >>"${LOG_FILE}" 2>&1 &

  local new_pid=$!
  echo "${new_pid}" > "${PID_FILE}"
  echo "==> Started PID ${new_pid} (logs: ${LOG_FILE})"
}

wait_for_health() {
  local url="http://127.0.0.1:${HOST_PORT}/health"
  for attempt in $(seq 1 15); do
    if curl -fs "${url}" 2>/dev/null | grep -q '"status":"ok"'; then
      echo "==> Healthcheck PASSED on attempt ${attempt}: ${url}"
      curl -fsS "${url}"
      echo ""
      return 0
    fi
    sleep 1
  done
  return 1
}

prune_old_releases() {
  # Keep the 8 newest releases so rollback stays fast while disk stays tidy.
  local count
  count="$(ls -1dt "${RELEASES_DIR}"/*/ 2>/dev/null | wc -l | tr -d ' ')"
  if [[ "${count}" -gt 8 ]]; then
    local current_real previous_real
    current_real="$(readlink -f "${CURRENT_LINK}" 2>/dev/null || true)"
    previous_real="$(readlink -f "${PREVIOUS_LINK}" 2>/dev/null || true)"
    ls -1dt "${RELEASES_DIR}"/*/ | tail -n +9 | while read -r old_dir; do
      local old_real
      old_real="$(readlink -f "${old_dir}" 2>/dev/null || true)"
      if [[ "${old_real}" != "${current_real}" && "${old_real}" != "${previous_real}" ]]; then
        rm -rf "${old_dir}"
      fi
    done
  fi
}

PREV_TARGET=""
if [[ -L "${CURRENT_LINK}" ]]; then
  PREV_TARGET="$(readlink -f "${CURRENT_LINK}" || true)"
fi

if [[ "${MODE}" == "deploy" ]]; then
  if [[ -z "${TARBALL_PATH}" || ! -f "${TARBALL_PATH}" ]]; then
    echo "Release tarball not found: ${TARBALL_PATH}"
    exit 1
  fi

  echo "==> Extracting ${TARBALL_PATH} -> ${TARGET_DIR}"
  rm -rf "${TARGET_DIR}"
  mkdir -p "${TARGET_DIR}"
  tar -xzf "${TARBALL_PATH}" -C "${TARGET_DIR}"
  rm -f "${TARBALL_PATH}"

  echo "==> Installing production dependencies (npm ci --omit=dev)..."
  (cd "${TARGET_DIR}" && npm ci --omit=dev --no-audit --no-fund)

elif [[ "${MODE}" == "rollback" ]]; then
  if [[ ! -d "${TARGET_DIR}" ]]; then
    # Accept both "1.0.0" and "v1.0.0" cleanly.
    if [[ -d "${RELEASES_DIR}/v${RELEASE_TAG}" ]]; then
      RELEASE_TAG="v${RELEASE_TAG}"
      TARGET_DIR="${RELEASES_DIR}/${RELEASE_TAG}"
    elif [[ "${RELEASE_TAG}" == v* && -d "${RELEASES_DIR}/${RELEASE_TAG#v}" ]]; then
      RELEASE_TAG="${RELEASE_TAG#v}"
      TARGET_DIR="${RELEASES_DIR}/${RELEASE_TAG}"
    else
      echo "Release '${RELEASE_TAG}' not found on server. Available releases in ${RELEASES_DIR}:"
      ls -1 "${RELEASES_DIR}" || true
      exit 1
    fi
  fi
else
  echo "Unknown mode: ${MODE} (expected deploy or rollback)"
  exit 1
fi

if [[ -n "${PREV_TARGET}" && "${PREV_TARGET}" != "$(readlink -f "${TARGET_DIR}")" ]]; then
  ln -sfn "${PREV_TARGET}" "${PREVIOUS_LINK}"
fi

ln -sfn "${TARGET_DIR}" "${CURRENT_LINK}"
start_from_dir "${CURRENT_LINK}"

if ! wait_for_health; then
  echo "!! Healthcheck FAILED for ${RELEASE_TAG}. Recent logs:"
  tail -n 40 "${LOG_FILE}" || true

  if [[ -n "${PREV_TARGET}" && -d "${PREV_TARGET}" && "${PREV_TARGET}" != "$(readlink -f "${TARGET_DIR}")" ]]; then
    echo "==> AUTO-ROLLING BACK to previous release: ${PREV_TARGET}"
    ln -sfn "${PREV_TARGET}" "${CURRENT_LINK}"
    start_from_dir "${CURRENT_LINK}"
    wait_for_health || echo "!! Rollback healthcheck also failed!"
  fi
  exit 1
fi

prune_old_releases
echo "==> Done! ${APP_ENV} is now serving ${RELEASE_TAG} on port ${HOST_PORT}."
