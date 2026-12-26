# Sprout Up — CI/CD with GitHub Actions (Course Blueprint)

- **Platform**: Sprout Up
- **Title**: CI/CD with GitHub Actions
- **Format**: Screen + Camera (1080p recommended, editor zoom 130–140%, terminal font ≥ 16pt)
- **Language**: Egyptian Arabic (with English technical terms kept in English)
- **Total Duration**: ~120 minutes (2 hours)
- **Target Audience**: Computer science students & fresh graduates in Egypt (familiar with basic Git, JavaScript/TypeScript, and basic Docker concepts — we still briefly recap what each piece does so nobody gets lost)
- **Live Server**: SSH alias `altare` (`nl-ams05.altare.global:26433`), Staging **`http://nl-ams05.altare.global:28816`**, Production **`http://nl-ams05.altare.global:26436`** (atomic Node symlink releases on Altare Sandbox; Docker + Trivy + GHCR run in GitHub Actions, plus `scripts/deploy-remote.sh` included for Docker-enabled VPS hosts)

---

## Learning Outcomes

By the end of this 2-hour course, a fresh graduate will be able to:

1. Explain **CI**, **Continuous Delivery**, and **Continuous Deployment** clearly in technical interviews.
2. Write, debug, and optimize real **GitHub Actions** workflows (`on`, `jobs`, `steps`, `needs`, `env`, `secrets`, `vars`, `permissions`, `concurrency`).
3. Protect `main` using **Branch Rulesets**, PR checks, and intentional red-to-green CI gates.
4. Build faster CI pipelines with **npm caching**, **parallel jobs**, **Node version matrix**, **coverage**, and **artifacts**.
5. Package a Node.js + TypeScript app in a hardened **multi-stage Docker image** and push immutable SHA tags to **GHCR**.
6. Add real DevSecOps layers: **Trivy**, **CodeQL**, **Dependabot**, least-privilege `GITHUB_TOKEN`, and commit-SHA pinning awareness.
7. Ship safely to a real Linux VPS over SSH (`altare`, port `26436`) with **GitHub Environments**, **manual approval**, `/health` smoke tests, and **auto-rollback**.
8. Automate **SemVer tags & GitHub Releases**, **Discord notifications**, **1-click manual rollback**, and **reusable workflows (`workflow_call`)**.

---

## Complete 2-Hour Schedule

| # | Chapter | Time | Duration | Key Deliverables on Screen | Script File |
| --- | --- | --- | --- | --- | --- |
| 1 | Intro & CI/CD Mental Model | `00:00 – 00:14` | 14 min | Camera intro, Sprout Up slides 1–4, CI vs Delivery vs Deployment, GitHub Actions anatomy | `docs/transcript/01-intro-and-cicd-concepts.md` |
| 2 | Demo App Tour & First Workflow | `00:14 – 00:30` | 16 min | Run `sprout-up-cicd-demo` locally, `/health` & `/api/courses`, push `.github/workflows/hello.yml` (`01-hello-workflow.yml`) | `docs/transcript/02-app-and-first-workflow.md` |
| 3 | Real CI Pipeline, Caching & Matrix | `00:30 – 00:50` | 20 min | Build `ci.yml` (`02` -> `03`): lint, typecheck, `npm ci`, cache hit before/after, matrix Node 20 & 22, coverage, build artifact, `concurrency`, `npm audit` | `docs/transcript/03-ci-pipeline-cache-matrix.md` |
| 4 | Branch Protection & Failure Debugging | `00:50 – 01:02` | 12 min | GitHub Ruleset on `main`, intentional broken test PR (blocked merge), read Actions logs, fix & push green PR, merge | `docs/transcript/04-branch-protection-and-failures.md` |
| 5 | Hardened Docker & GHCR | `01:02 – 01:20` | 18 min | Multi-stage `Dockerfile`, `.dockerignore`, `USER node`, `HEALTHCHECK`, `04-docker-build-ghcr.yml`, GHCR Packages UI, immutable `sha-` tags vs `:latest` | `docs/transcript/05-docker-and-ghcr.md` |
| 6 | Security: Trivy, CodeQL & Dependabot | `01:20 – 01:32` | 12 min | `05-security-trivy.yml`, `codeql.yml`, `dependabot.yml`, Security tab overview, `permissions`, `${{ }}` injection warning, SHA pinning (2026 Trivy supply-chain lesson) | `docs/transcript/06-security-trivy-codeql-dependabot.md` |
| 7 | CD to VPS (`altare`), Staging & Approvals | `01:32 – 01:50` | 18 min | SSH secrets, live `staging` (`:28816`) -> `production` (`:26436`) with Required Reviewers approval gate, atomic symlink releases, live side-by-side browser refresh, healthcheck auto-rollback (+ `deploy-remote.sh` Docker VPS note) | `docs/transcript/07-cd-ssh-altare-environments.md` |
| 8 | SemVer Releases, Alerts, Rollback & Reusable CI | `01:50 – 02:02` | 12 min | Push `v1.0.0` & `v1.1.0` (`release.yml`), Discord webhook (`notify`), manual `rollback.yml` back to `1.0.0`, `reusable-node-ci.yml`, interview tips & Sprout Up outro | `docs/transcript/08-semver-notifications-rollback-reusable.md` |

---

## Pre-Recording Checklist (What You Need Ready)

- [ ] New **GitHub repository** created (e.g. `sprout-up-cicd-demo`). Note: **public** gives unlimited free Actions minutes and effortless CodeQL without paid GitHub Advanced Security! *(Check `docs/04-GITHUB-SETTINGS-GUIDE.md`.)*
- [ ] **`altare` VPS verified**: Docker + `curl` installed, deploy SSH key generated & added to `~/.ssh/authorized_keys`, port `26436` reachable from your browser (`docs/02-SERVER-SETUP-ALTARE.md`).
- [ ] **GitHub Secrets & Variables configured** (`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_PORT`, optional `DISCORD_WEBHOOK_URL`, repo variable `PUBLIC_APP_URL`).
- [ ] **Discord test server webhook** ready (optional, takes 30 seconds — great visual punch on screen!).
- [ ] **Open browser tabs pre-staged**:
  1. GitHub repository (Code, Pull Requests, Actions, Security, Packages, Settings)
  2. Live app URL `http://<ALTARE_IP>:26436`
  3. `docs/slides.html` (fullscreen in a clean tab)
  4. Discord channel (if demoing notifications)
- [ ] **Secrets hygiene check**: Hide/blur `~/.ssh`, private keys, server IP if sensitive, and any webhook URL while recording!
- [ ] **Audio/screen check**: DND enabled, terminal font large, VS Code Zen/clean sidebar, `docs/03-RECORDING-CHEATSHEET.md` open on your second monitor.
