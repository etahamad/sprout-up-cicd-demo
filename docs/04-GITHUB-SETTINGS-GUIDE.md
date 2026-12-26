# GitHub Repository Settings Guide (Click-by-Click)

Do these steps once after creating the repository and pushing the initial codebase.

---

## 1. Repository Visibility & Actions Permissions

1. **Visibility**: **Public** is easiest for recording this course (unlimited free Actions minutes + free CodeQL scanning + easier for Sprout Up students to clone).
   - If you use **Private**, remember CodeQL code scanning requires GitHub Code Security / Advanced Security, and free minutes are capped (2,000 min/month).
2. **Settings -> Actions -> General**:
   - Under **Actions permissions**: select `Allow all actions and reusable workflows`.
   - Under **Workflow permissions**: select `Read repository contents and packages permissions` (keep default minimal — our workflows explicitly declare `permissions:`!).

---

## 2. Secrets & Variables

Go to **Settings -> Secrets and variables -> Actions**:

### Repository Secrets
| Name | Value |
| --- | --- |
| `SSH_HOST` | Hostname / IP of `altare` |
| `SSH_USER` | SSH username on `altare` |
| `SSH_PORT` | SSH port on `altare` (e.g. `22`) |
| `SSH_PRIVATE_KEY` | Dedicated deploy private key (`sprout_up_deploy_key`) |
| `DISCORD_WEBHOOK_URL` | *(Optional)* Discord webhook URL for deployment alerts |

### Repository Variables
| Name | Value |
| --- | --- |
| `PUBLIC_APP_URL` | `http://<ALTARE_IP>:26436` |

---

## 3. GitHub Environments (`staging` & `production`)

Go to **Settings -> Environments**:

1. Create environment **`staging`**:
   - No required reviewer (auto-deploys on merge to `main`).
2. Create environment **`production`**:
   - Check **Required reviewers** → add your own GitHub username!
   - *(Optional)* Under **Deployment branches and tags**, limit to `main` and `v*.*.*`.
   - Click **Save protection rules**.

*(Note: On a free GitHub account, Environment protection rules like Required Reviewers require a **Public** repository.)*

---

## 4. Branch Protection Ruleset (`main`)

Go to **Settings -> Rules -> Rulesets -> New ruleset -> New branch ruleset**:

- **Ruleset name**: `Protect main`
- **Enforcement status**: `Active`
- **Target branches**: Add target → `Include default branch`
- Check:
  - **Require a pull request before merging** (set Required approvals to `0` if you're recording solo, so you can merge your own green PR on camera without needing a second account — explain to students that teams set this to `1` or `2`!)
  - **Require status checks to pass** → check **Require branches to be up to date before merging** → add these checks *(they appear in the search box after `ci.yml` runs once)*:
    - `Lint & Typecheck`
    - `Test (Node 20)`
    - `Test (Node 22)`
    - `Build TypeScript`
  - **Block force pushes**
  - **Restrict deletions**
- Click **Create**.

---

## 5. GHCR Package Visibility Note

After the first Docker push to `ghcr.io/<owner>/<repo>`, go to your profile/org **Packages** tab → click the package → **Package settings**:
- If your repo is **public**, the package stays linked cleanly.
- Even if **private**, our workflows pass `GHCR_TOKEN` (`GITHUB_TOKEN`) via stdin during `docker login ghcr.io` and log out cleanly afterward!

---

## 6. Discord Webhook (Optional, ~30 Seconds)

In any private Discord test server:
1. Channel Settings (gear icon) → **Integrations** → **Webhooks** → **New Webhook**.
2. Name it `Sprout Up CI/CD`, copy the Webhook URL.
3. Paste into GitHub Secret **`DISCORD_WEBHOOK_URL`** (off-camera!).
