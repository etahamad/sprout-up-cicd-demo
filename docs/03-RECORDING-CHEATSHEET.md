# Recording Cheatsheet — Second Monitor Reference

Keep this file open off-camera while recording!

---

## Recording Flow & Exact Commands

### Pre-Flight (Before Pressing Record)
- Check mic + 1080p display scaling + Do Not Disturb ON.
- Close unrelated tabs; hide any `.env`, SSH keys, or IP credentials.
- Open `docs/slides.html` (press `F` or browser fullscreen; `←` / `→` arrows, `N` for notes).
- Confirm `npm run check` passes locally.

### Chapter 1 (`00:00 – 00:14`) — Slides Only + Camera
- Slides 1 → 6 in `docs/slides.html`.
- Emphasize: "CI/CD مش أداة واحدة — دي ثقافة و pipeline بتحمي الكود قبل ما يروح للـ users".

### Chapter 2 (`00:14 – 00:30`) — Local App + First Workflow
```powershell
npm ci
npm run dev
# Show http://localhost:3000, /health, /api/courses
```
- Copy `.github-step-by-step/01-hello-workflow.yml` → `.github/workflows/hello.yml`.
- Commit & push, open **Actions** tab, inspect runner OS & logs.

### Chapter 3 (`00:30 – 00:50`) — Full CI (`02` → `03` → `ci.yml`)
- Delete `hello.yml` (or disable it) so the Actions tab stays clean.
- Start with `.github-step-by-step/02-ci-lint-typecheck-test.yml` as `.github/workflows/ci.yml` → push → note install time.
- Upgrade to `.github/workflows/ci.yml` (cache + `concurrency` + parallel jobs + Node 20/22 matrix + coverage + artifact + `npm audit`).
- Push twice quickly to show `concurrency` canceling the first stale run!
- Show the **cache hit** speedup on the second run + download `coverage-report-node-22` artifact.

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

### Chapter 7 (`01:32 – 01:50`) — CD to `altare` (Port `26436`)
- Show Secrets page **names only** (never reveal values!).
- Show `staging` & `production` Environments (with Required Reviewers on `production`).
- Merge a small visible change to `main` (e.g. add a new course `"System Design for Fresh Grads"` in `src/data/courses.ts` and bump dashboard subtitle/version text if desired).
- Watch `cd.yml` run: Build & Scan -> Push -> Staging (`127.0.0.1:26435`) -> **WAITING FOR APPROVAL** -> click **Review deployments -> Approve and deploy** -> Production (`0.0.0.0:26436`).
- Refresh `http://<ALTARE_IP>:26436` on camera — students see the new SHA, healthy badge, and course live!
- Optional terminal proof on `altare`:
```bash
ssh altare "docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
ssh altare "curl -s http://127.0.0.1:26435/health"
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
- Refresh port `26436` → shows `v1.1.0` + `"Kubernetes 101"` + Discord notification arrives!
- Now demonstrate **1-click rollback**: Actions -> **Rollback Production** -> Run workflow -> `image_tag: 1.0.0`!
- Refresh port `26436` → reverts cleanly back to **`v1.0.0`** without `"Kubernetes 101"`!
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
