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

## Complete 2-Hour Schedule (Smooth 9-Step Staircase)

| # | Chapter | Time | Duration | Key Deliverables on Screen | Script File |
| --- | --- | --- | --- | --- | --- |
| 1 | Mental Model & Basics Primers | `00:00 – 00:16` | 16 min | Camera intro, CI vs Delivery vs Deployment, 4 Actions words, 3 tiny primers (Git/PR, YAML, Env/SSH), Slides 1–8 | `docs/transcript/01-intro-concepts-and-primers.md` |
| 2 | Demo App Tour & Hello Runner | `00:16 – 00:30` | 14 min | Run `sprout-up-cicd-demo` locally, **live blank-file `hello.yml`** on `demo/01-hello-workflow` -> green run | `docs/transcript/02-app-and-hello-runner.md` |
| 3 | Baby CI: Just One Simple Job | `00:30 – 00:42` | 12 min | `.github-step-by-step/02-ci-lint-typecheck-test.yml`: `checkout`, `setup-node`, `npm ci`, lint, typecheck, test, build (1 linear job!) | `docs/transcript/03-baby-ci-single-job.md` |
| 4 | Branch Protection & Broken PR | `00:42 – 00:54` | 12 min | Active `Protect main` Ruleset, break `tests/validation.test.ts` on PR -> blocked merge -> read Vitest log -> fix -> squash merge | `docs/transcript/04-branch-protection-and-broken-pr.md` |
| 5 | Upgrade CI: One Pain → One Fix | `00:54 – 01:08` | 14 min | `02` -> `03` -> `ci.yml`: `cache: npm`, parallel jobs + `needs:`, Node 20/22 matrix, `concurrency`, `upload-artifact`, 30s bonus (`timeout-minutes`, `npm audit`) | `docs/transcript/05-upgrade-ci-one-pain-one-fix.md` |
| 6 | Basic Docker & GHCR | `01:08 – 01:22` | 14 min | Simple **2-stage idea first**, `.dockerignore`, `USER node`, `04-docker-build-ghcr.yml`, immutable `sha-` tags vs `:latest`, GitHub Packages UI | `docs/transcript/06-basic-docker-and-ghcr.md` |
| 7 | Security: Trivy, 3-Stage Fix, CodeQL & Dependabot | `01:22 – 01:36` | 14 min | Trivy caught **39 CVEs** -> NOW reveal **3-stage `Dockerfile`** (`deps` + `apk upgrade` + strip `npm`), CodeQL, live Dependabot PR #2 vs #3, 3 simple rules + SHA pinning bonus | `docs/transcript/07-security-trivy-3stage-codeql-dependabot.md` |
| 8 | Live Deploy: Staging → Approve → Prod | `01:36 – 01:50` | 14 min | Simple mental model first, SSH secrets, live `staging` (`:28816`) -> **Approve** -> `production` (`:26436`), *then* symlink releases + auto-rollback (+ `deploy-remote.sh` note) | `docs/transcript/08-live-deploy-staging-approve-prod.md` |
| 9 | SemVer Releases, Rollback & Wrap-Up | `01:50 – 02:02` | 12 min | Tag `v1.0.0` -> `"Kubernetes 101"` -> `v1.1.0`, Discord alert, 1-click **Rollback Production** to `v1.0.0`, 1-min Reusable CI teaser, CV tips & outro | `docs/transcript/09-releases-rollback-alerts-wrapup.md` |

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
