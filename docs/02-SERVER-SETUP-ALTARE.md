# Server Setup Guide — `altare` VPS & External Port `26436`

This guide prepares your existing SSH host alias **`altare`** to receive automated Docker deployments from GitHub Actions without exposing your personal SSH key.

> **Security rule for the course**: Create a **dedicated deploy SSH key** for GitHub Actions — do **not** upload your personal `id_ed25519` key to GitHub Secrets! That way you can revoke CI/CD access in one second without locking yourself out.

---

## 1. Verify Docker & Ports on `altare`

From your local terminal:

```powershell
ssh altare
```

Once connected to `altare`:

```bash
# Confirm Docker and curl exist
docker --version
docker compose version
curl --version

# If Docker is NOT installed yet (Ubuntu/Debian):
# curl -fsSL https://get.docker.com | sh
# sudo usermod -aG docker "$USER"
# (log out and back in)

# Confirm port 26436 is currently free
sudo ss -tulpn | grep -E ':26436|:26435' || echo "Ports 26436 and 26435 are free!"

# Create state directory for rollback metadata (if using deploy-remote.sh / cd.yml)
sudo mkdir -p /opt/sprout-up
sudo chown "$USER":"$USER" /opt/sprout-up
```

If `ufw` is active, confirm external access to **26436**:

```bash
sudo ufw status
# Only if 26436 is missing:
# sudo ufw allow 26436/tcp comment "Sprout Up CI/CD Demo"
```

---

## 2. How Staging vs Production Share `altare`

| Environment | Container Name | Binding | Port | Reachable From |
| --- | --- | --- | --- | --- |
| **Staging** | `sprout-up-staging` | `127.0.0.1:26435->3000` | `26435` (loopback) | SSH smoke test (`curl http://127.0.0.1:26435/health`) — **no extra firewall port needed** |
| **Production** | `sprout-up-prod` | `0.0.0.0:26436->3000` | `26436` (external) | Public browser (`http://<ALTARE_IP>:26436`) |

*If you later open a second firewall port for staging, update `BIND_HOST` and `HOST_PORT` in `.github/workflows/cd.yml`.*

---

## 3. Create a Dedicated Deploy Key for GitHub Actions

Run this **on your local machine** (keep the private key off the repo and out of camera view!):

```powershell
ssh-keygen -t ed25519 -C "github-actions-sprout-up" -f "$env:USERPROFILE\.ssh\sprout_up_deploy_key" -N ""
```

1. Copy the **public** key (`sprout_up_deploy_key.pub`) to `altare`:

```powershell
type "$env:USERPROFILE\.ssh\sprout_up_deploy_key.pub" | ssh altare "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

2. Test the new key explicitly:

```powershell
ssh -i "$env:USERPROFILE\.ssh\sprout_up_deploy_key" altare "docker ps"
```

3. Copy the **private** key contents into GitHub Secret `SSH_PRIVATE_KEY` (off-camera!), and find the SSH connection values from your local `altare` config (without showing them on screen!):

```powershell
ssh -G altare | Select-String -Pattern '^(hostname|user|port) '
```

Enter those values in GitHub **Settings -> Secrets and variables -> Actions**:

| Secret / Variable | Type | Value |
| --- | --- | --- |
| `SSH_HOST` | Secret | `hostname` output for `altare` |
| `SSH_USER` | Secret | `user` output for `altare` |
| `SSH_PORT` | Secret | `port` output for `altare` (usually `22`) |
| `SSH_PRIVATE_KEY` | Secret | Full contents of `sprout_up_deploy_key` (including `BEGIN`/`END` lines) |
| `DISCORD_WEBHOOK_URL` | Secret (optional) | Discord channel webhook URL |
| `PUBLIC_APP_URL` | Variable | `http://<ALTARE_IP>:26436` |

---

## 4. Quick Pre-Recording Smoke Test (Optional)

Run a quick check on `altare` before pressing Record so you know Docker pulls from `ghcr.io` cleanly and your browser loads port `26436`:

```bash
ssh altare "docker run --rm hello-world && docker system df"
```

---

## 5. Clean-Up After the Course

When you finish recording and no longer want the demo running publicly:

```bash
ssh altare "docker rm -f sprout-up-prod sprout-up-staging && rm -f /opt/sprout-up/*.previous_image"
```

And remove the `github-actions-sprout-up` line from `~/.ssh/authorized_keys` on `altare` if you want to revoke the deploy key.
