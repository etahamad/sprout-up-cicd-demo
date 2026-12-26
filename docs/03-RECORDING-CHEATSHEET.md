# Recording Cheatsheet — Second Monitor Reference

Keep this file open off-camera while recording!

---

## Recording Flow & Exact Commands

### Pre-Flight (Before Pressing Record)
- Check mic + 1080p display scaling + Do Not Disturb ON.
- Close unrelated tabs; hide any `.env`, SSH keys, or IP credentials.
- Open `docs/slides.html` (press `F` or browser fullscreen; `←` / `→` arrows, `N` for notes).
- Confirm `npm run check` passes locally.

### Chapter 1 (`00:00 – 00:20`) — Slides + Beginner Primers + Camera
- Slides 1 → 8 in `docs/slides.html` (includes the 3 quick primers: **Git/PR Flow**, **YAML Basics**, **Env Vars & SSH Lock/Key**).
- Emphasize: "CI/CD مش أداة واحدة — دي ثقافة و pipeline بتحمي الكود قبل ما يروح للـ users".

### Chapter 2 (`00:20 – 00:36`) — Local App + First Workflow From Scratch (Blank File!)
```bash
npm ci
npm run dev
# Show http://localhost:3000, /health, /api/courses
git checkout -b demo/01-hello-workflow
```
- Create a **blank** `.github/workflows/hello.yml` live, type the 17 lines (with `branches: [main, "demo/**"]`), commit & push, open **Actions** tab, watch it turn green live!
- Switch back to `main` (`git checkout main`) when done.

### Chapter 3 (`00:36 – 00:50`) — Full CI Walkthrough (`02` → `03` → `ci.yml`)
- Compare `.github-step-by-step/02-ci-lint-typecheck-test.yml` → `03-ci-caching-and-matrix.yml` → live `.github/workflows/ci.yml` (cache + `concurrency` + parallel jobs + Node 20/22 matrix + coverage + artifact + `npm audit`).
- Open the latest completed `CI` run summary to show the parallel graph, cache hit, and downloadable `coverage-report-node-22` / `dist-bundle` artifacts.

### Chapter 4 (`00:50 – 01:02`) — Branch Protection + Intentional Failure
- Walk through `main` Ruleset (`Require status checks: Lint & Typecheck, Test (Node 20), Test (Node 22), Build TypeScript`).
- Intentional broken PR:
```powershell
git checkout -b feat/broken-test
```
  Change `tests/validation.test.ts` line 6 expected value to `'ci-cd-WRONG'`.
```powershell
git add tests/validation.test.ts
git commit -m "test: intentionally break slugify test for CI demo"
git push -u origin feat/broken-test
```
- Open PR on GitHub → show red `✗` blocking the **Merge** button!
- Fix the line back to `'ci-cd-with-github-actions'`, commit & push → green `✓` → Merge PR!
- *(Tip: also briefly mention leaving a typo/unused variable to fail ESLint in real teams.)*

### Chapter 5 (`01:02 – 01:20`) — Docker + GHCR
- Walk through `Dockerfile` (2 stages, `USER node`, `EXPOSE 3000`, `HEALTHCHECK`, `APP_VERSION`/`GIT_SHA` build args) and `.dockerignore`.
- Explain why `docker/build-push-action@v7` uses `cache-from: type=gha` and immutable `sha-<7chars>` tags.
- Open **Packages** tab on GitHub to show the pushed image layers & tags.

### Chapter 6 (`01:20 – 01:32`) — Security (Trivy + CodeQL + Dependabot)
- Show Trivy step in `cd.yml` (`exit-code: "1"`, `ignore-unfixed: true`, `CRITICAL,HIGH`).
- Explain the real **2026 supply-chain lesson**: why pinning `aquasecurity/trivy-action` to a commit SHA matters more than mutable tags!
- Open `codeql.yml` and `dependabot.yml` + GitHub **Security** tab.
- Call out:
  - Least-privilege `permissions:`
  - Never interpolate `${{ github.event.pull_request.title }}` directly inside `run:`
  - Never commit `.env` or SSH private keys

### Chapter 7 (`01:32 – 01:50`) — CD to `altare` (Staging `:28816` & Prod `:26436`)
- Show Secrets page **names only** (never reveal values!).
- Show `staging` (`http://nl-ams05.altare.global:28816`) & `production` (`http://nl-ams05.altare.global:26436`) Environments (Required Reviewers on `production`).
- Merge a small visible change to `main` (e.g. add a new course `"System Design for Fresh Grads"` in `src/data/courses.ts`).
- Watch `cd.yml` run: Build Docker + Release Bundle -> Trivy Scan -> GHCR Push -> Staging (`:28816` updates live!) -> **WAITING FOR APPROVAL** -> open **both** `:28816` and `:26436` side by side so students see staging already updated while production is still on the old version!
- Click **Review deployments -> Approve and deploy** -> refresh `http://nl-ams05.altare.global:26436` — production catches up live!
- Optional terminal proof on `altare`:
```bash
ssh altare "ls -la /opt/sprout-up/staging /opt/sprout-up/production"
ssh altare "curl -s http://127.0.0.1:28816/health; echo; curl -s http://127.0.0.1:26436/health"
```

### Chapter 8 (`01:50 – 02:02`) — SemVer, Discord, Rollback & Reusable CI
- Tag and push `v1.0.0`:
```powershell
git checkout main
git pull
git tag v1.0.0
git push origin v1.0.0
```
- Make a visible update (e.g., add a `"Kubernetes 101"` course to `src/data/courses.ts`), commit & push, then tag `v1.1.0`:
```powershell
git add src/data/courses.ts
git commit -m "feat: add Kubernetes 101 course"
git push origin main
git tag v1.1.0
git push origin v1.1.0
```
- Refresh `http://nl-ams05.altare.global:26436` → shows `v1.1.0` + `"Kubernetes 101"` + GitHub Release has both the Docker image on GHCR and `sprout-up-v1.1.0.tar.gz` asset!
- Now demonstrate **1-click rollback**: Actions -> **Rollback Production** -> Run workflow -> `release_tag: v1.0.0` (or `1.0.0`)!
- Refresh port `26436` → reverts cleanly back to **`v1.0.0`** in seconds!
- Briefly open `.github/workflows/reusable-node-ci.yml` (2 minutes max) to explain DRY pipelines across microservices.

---

## YouTube / Sprout Up Chapter Timestamps (Ready to Paste)

```text
00:00 Intro — ليه الـ CI/CD أهم مهارة لـ Fresh Grad؟
04:30 CI vs Continuous Delivery vs Continuous Deployment
09:30 GitHub Actions Anatomy (Workflow, Job, Step, Runner)
14:00 Demo App Tour & Local Setup
21:00 Your First Workflow (Hello Sprout Up)
30:00 Real CI Pipeline: Lint, Typecheck, Test & Build
38:00 npm Caching, Concurrency & Parallel Jobs
44:00 Matrix Builds (Node 20 & 22) + Artifacts + Audit
50:00 Branch Protection Rulesets
54:00 Intentional Failure Demo (PR Blocked -> Debug -> Fix)
1:02:00 Production Multi-stage Dockerfile & .dockerignore
1:12:00 Build & Push Immutable Images to GHCR
1:20:00 Container Security with Trivy & Supply-Chain Pinning
1:26:00 CodeQL (SAST), Dependabot & Workflow Security Rules
1:32:00 CD to VPS via SSH (altare + Port 26436)
1:40:00 GitHub Environments, Staging & Manual Approval Gate
1:47:00 Healthcheck Smoke Test & Auto-Rollback
1:50:00 SemVer Tags & Automated GitHub Releases (v1.0.0 -> v1.1.0)
1:54:00 Discord Notifications & 1-Click Manual Rollback
1:58:00 Reusable Workflows + Interview Tips & Wrap-Up
```
