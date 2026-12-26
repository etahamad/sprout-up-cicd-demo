# Recording Cheatsheet — Second Monitor Reference (Smooth 9-Step Staircase)

Keep this file open off-camera while recording!

---

## Pre-Flight (Before Pressing Record)
- Check mic + 1080p display scaling + Do Not Disturb ON.
- Close unrelated tabs; hide any `.env`, SSH keys, or webhook URLs.
- Open `docs/slides.html` (13 slides: `←` / `→` arrows, `N` for Egyptian Arabic notes).
- Confirm `main` is checked out and pulled (after merging PR #4).

## Recording Flow & Exact Commands

### Ch 1 (`00:00 – 00:16`) — Mental Model & 3 Primers
- Slides 1 → 8 in `docs/slides.html` (hold back jargon like `matrix`/`CodeQL`/`symlinks` for later!).

### Ch 2 (`00:16 – 00:30`) — Local App + Live Blank-File `hello.yml`
```bash
npm ci
npm run check
npm run dev
# Show http://localhost:3000, /health, /api/courses, then Ctrl+C
git checkout -b demo/01-hello-workflow
```
- Create a **blank** `.github/workflows/hello.yml` live, type the 17 lines (with `branches: [main, "demo/**"]`), push, open **Actions** tab, watch it turn green live!
- Return to `main`: `git checkout main`.

### Ch 3 (`00:30 – 00:42`) — Baby CI (1 Simple Job)
- Open `.github-step-by-step/02-ci-lint-typecheck-test.yml` and read it line by line (`checkout`, `setup-node`, `npm ci` vs `npm install`, `lint`, `typecheck`, `test`, `build`).

### Ch 4 (`00:42 – 00:54`) — Branch Protection + Break 1 Test!
- Show active `Protect main` Ruleset on GitHub.
```bash
git checkout -b feat/broken-test
```
- Edit `tests/validation.test.ts` line 6 → `'ci-cd-WRONG'`.
```bash
git add tests/validation.test.ts
git commit -m "test: intentionally break slugify assertion for CI demo"
git push -u origin feat/broken-test
```
- Open PR → show **Merge blocked** + read red Vitest log → fix back to `'ci-cd-with-github-actions'` → commit & push → green → **Squash and merge** → `git checkout main && git pull`.

### Ch 5 (`00:54 – 01:08`) — Upgrade CI (One Pain → One Fix)
- Slide 9 + compare `02` → `03` → live `.github/workflows/ci.yml`:
  1. `cache: npm`
  2. Parallel jobs + `needs:`
  3. `matrix: ["20", "22"]` (`fail-fast: false`)
  4. `concurrency: cancel-in-progress: true`
  5. `upload-artifact@v7`
  6. 30s bonus: `timeout-minutes: 5` & `npm audit --omit=dev`
- Open latest green `CI` run summary to show the parallel graph & downloadable artifacts.

### Ch 6 (`01:08 – 01:22`) — Basic Docker & GHCR (2-Stage Idea First)
- Slide 10 + `.dockerignore` + `.github-step-by-step/04-docker-build-ghcr.yml` + GitHub **Packages** tab.
- Save the 3-stage `rm -rf npm` twist for Ch 7!

### Ch 7 (`01:22 – 01:36`) — Security (Trivy → 3-Stage Fix, CodeQL, Dependabot)
- Slide 11 + `.github-step-by-step/05-security-trivy.yml` → tell the **39 CVEs** story → open real `Dockerfile` (3 stages: `deps` + `apk upgrade` + strip `npm`).
- Show `codeql.yml` (2 min), `dependabot.yml`, and real **PR #2 (green) vs PR #3 (red) vs PR #1 (Node 26)**.
- 3 simple rules + commit SHA pinning as senior bonus tip.

### Ch 8 (`01:36 – 01:50`) — Live Deploy (`:28816` → Approve → `:26436`)
- Show Secrets **names only**, `staging` (`http://nl-ams05.altare.global:28816`), `production` (`http://nl-ams05.altare.global:26436`).
- Merge a small visible change in `src/data/courses.ts` via PR → watch **Staging `:28816`** update live while **Production `:26436`** stays on old SHA → click **Review deployments → Approve and deploy** → refresh `:26436`!
- Briefly explain `releases/<tag>` + `current` symlink (instant rollback) and mention `scripts/deploy-remote.sh` for Docker VPS hosts.

### Ch 9 (`01:50 – 02:02`) — SemVer Releases, Alerts, Rollback & Wrap-Up
- Slide 12 + `release.yml`:
```bash
git tag v1.0.0 && git push origin v1.0.0
# Add "Kubernetes 101" course via PR, merge, pull, then:
git tag v1.1.0 && git push origin v1.1.0
```
- Show Discord alert (if webhook configured) + refresh `:26436` (`v1.1.0` + `Kubernetes 101`).
- Run **Actions → Rollback Production** with `release_tag: v1.0.0` → refresh `:26436` (reverts instantly!).
- 1-minute glance at `reusable-node-ci.yml` + Slide 13 CV/interview tips + outro.

---

## YouTube / Sprout Up Chapter Timestamps

```text
00:00 Intro — ليه الـ CI/CD أهم مهارة لـ Fresh Grad؟
03:00 CI vs Continuous Delivery vs Continuous Deployment
07:00 GitHub Actions in 4 Simple Words
10:00 Quick Primers: Git/PR, YAML & Env/SSH
16:00 Demo App Tour & Local Setup
22:00 Your First Workflow From a Blank File (hello.yml)
30:00 Baby CI: One Simple Job (checkout, setup-node, npm ci)
42:00 Branch Protection Rulesets (Protect main)
46:00 Breaking a Test on Purpose (PR Blocked -> Debug -> Fix)
54:00 Upgrade CI: Cache, Parallel Jobs, Matrix, Concurrency & Artifacts
1:08:00 Basic Docker & Immutable Images on GHCR
1:22:00 Trivy Caught 39 CVEs -> 3-Stage Hardened Dockerfile
1:28:00 CodeQL, Dependabot (Real Green vs Red PRs) & Security Rules
1:36:00 Live Deploy: Staging (:28816) -> Approve -> Production (:26436)
1:48:00 Atomic Symlinks & Auto-Rollback Explained
1:50:00 SemVer Releases (v1.0.0 -> v1.1.0) & GitHub Release Assets
1:54:00 Discord Alerts & 1-Click Rollback
1:58:00 Reusable CI Teaser, Interview Tips & Wrap-Up
```
