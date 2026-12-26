# Server Setup Guide — `altare` Sandbox (`nl-ams05.altare.global`)

## Real Network Allocations (from Altare Console)

| Service | Host | Port | Live URL |
| --- | --- | --- | --- |
| **SSH (Primary)** | `nl-ams05.altare.global` | `26433` | `ssh altare` |
| **Staging** | `nl-ams05.altare.global` | `28816` | `http://nl-ams05.altare.global:28816` |
| **Production** | `nl-ams05.altare.global` | `26436` | `http://nl-ams05.altare.global:26436` |

No extra port allocations are needed!

---

## Important Finding About Altare Sandbox & Docker

`altare` is an **Altare Sandbox** (Debian 13 trixie running inside an unprivileged container with `tini` as PID 1, `CapEff=0`, `NoNewPrivs=1`, and no systemd). That means the **Docker daemon (`dockerd`) cannot run inside it**.

So the course uses the cleanest real-world setup for managed sandboxes:
1. **CI (`cd.yml` & `release.yml`)** still builds the hardened **multi-stage Docker image**, scans it with **Trivy**, and pushes immutable tags to **GHCR** (`ghcr.io/etahamad/sprout-up-cicd-demo`).
2. **CD** ships the compiled immutable **Node.js release tarball** (`dist/`, `public/`, `package.json`, `package-lock.json`, `.env.release`) over SSH to `altare` using **`scripts/deploy-node-release.sh`** — with **atomic symlink releases**, **`/health` smoke tests**, **auto-rollback**, and **instant 1-click rollback**!
3. **`scripts/deploy-remote.sh`** is also included in the repo as the **Docker VPS variant** for students renting a full KVM VPS (Hetzner, DigitalOcean, etc.) where `dockerd` runs.

Already confirmed on `altare`:
- User is `root` (no `sudo` needed).
- `node v20.19.2`, `npm 11.21.3`, `git 2.47.3`, `tar 1.35`, `curl 8.14.1`, `jq`, `setsid`, and `nohup` are installed.
- Ports `26436` and `28816` are free.
- `/opt/sprout-up/staging/releases` and `/opt/sprout-up/production/releases` are already created.

---

## 1. Create a Dedicated Deploy SSH Key for GitHub Actions

Run on your **local Windows machine** (keep the private key off the repo and out of camera view!):

```powershell
ssh-keygen -t ed25519 -C "github-actions-sprout-up" -f "$env:USERPROFILE\.ssh\sprout_up_deploy_key" -N ""
```

Copy the **public** key to `altare`:

```powershell
type "$env:USERPROFILE\.ssh\sprout_up_deploy_key.pub" | ssh altare "mkdir -p /root/.ssh && chmod 700 /root/.ssh && cat >> /root/.ssh/authorized_keys && chmod 600 /root/.ssh/authorized_keys"
```

Verify the new key works:

```powershell
ssh -i "$env:USERPROFILE\.ssh\sprout_up_deploy_key" altare "node -v && ls -la /opt/sprout-up"
```

---

## 2. GitHub Secrets & Variables Values

Go to **https://github.com/etahamad/sprout-up-cicd-demo/settings/secrets/actions**:

| Name | Type | Value |
| --- | --- | --- |
| `SSH_HOST` | Secret | `nl-ams05.altare.global` |
| `SSH_USER` | Secret | `root` |
| `SSH_PORT` | Secret | `26433` |
| `SSH_PRIVATE_KEY` | Secret | Full contents of `%USERPROFILE%\.ssh\sprout_up_deploy_key` (including `BEGIN`/`END` lines) |
| `DISCORD_WEBHOOK_URL` | Secret (optional) | Discord webhook URL |
| `PUBLIC_APP_URL` | Variable | `http://nl-ams05.altare.global:26436` |

---

## 3. Useful Inspection Commands During / After Recording

```bash
# Check both running Node processes
ssh altare "ps aux | grep 'dist/server.js' | grep -v grep"

# Check active symlinks & stored releases
ssh altare "ls -la /opt/sprout-up/staging /opt/sprout-up/production /opt/sprout-up/production/releases"

# Check logs
ssh altare "tail -n 30 /opt/sprout-up/production/app.log"
```

---

## 4. Clean-Up After the Course

```bash
ssh altare "for e in staging production; do [ -f /opt/sprout-up/\$e/app.pid ] && kill \$(cat /opt/sprout-up/\$e/app.pid) 2>/dev/null || true; done; rm -rf /opt/sprout-up"
```

And remove the `github-actions-sprout-up` line from `/root/.ssh/authorized_keys` when you want to revoke CI/CD access.
