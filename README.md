# Sprout Up — CI/CD with GitHub Actions

A hands-on 2-hour technical course repository designed for **computer science students and fresh graduates in Egypt**.

It pairs a lightweight **Node.js + TypeScript (Express + Vitest + ESLint + Docker)** mini course catalog app with a complete, production-minded **GitHub Actions** pipeline: CI checks, caching, matrix builds, multi-stage Docker images on GHCR, Trivy + CodeQL + Dependabot security scanning, staging & production SSH deployment with healthchecks and auto-rollback, GitHub Environments with manual approval, SemVer releases, Discord notifications, and reusable workflows.

## Quick Start (Local)

```bash
npm ci
npm run dev
# Open http://localhost:3000
```

Run the exact same checks that run in CI:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## API Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Sprout Up live status & course catalog dashboard |
| `GET` | `/health` | Container healthcheck & deployment smoke test |
| `GET` | `/api/version` | Deployed `version`, `commit` SHA, and `environment` |
| `GET` | `/api/courses` | List courses (supports `?level=`, `?track=`, `?q=`) |
| `GET` | `/api/courses/:id` | Fetch a single course |
| `POST` | `/api/courses` | Validate and add a new course |

## Repository Guide

- **Workflows**: [`.github/workflows/`](.github/workflows/) — `ci.yml`, `cd.yml`, `codeql.yml`, `release.yml`, `rollback.yml`, `reusable-node-ci.yml`
- **Progressive Snapshots**: [`.github-step-by-step/`](.github-step-by-step/) — chapter-by-chapter YAML files for live teaching
- **Course Blueprint**: [`docs/00-COURSE-BLUEPRINT.md`](docs/00-COURSE-BLUEPRINT.md)
- **Egyptian Arabic Script**: [`docs/01-TRANSCRIPT-EGYPTIAN-ARABIC.md`](docs/01-TRANSCRIPT-EGYPTIAN-ARABIC.md) (links to all 8 chapters in `docs/transcript/`)
- **VPS Setup (`altare`, port `26436`)**: [`docs/02-SERVER-SETUP-ALTARE.md`](docs/02-SERVER-SETUP-ALTARE.md)
- **Recording Cheatsheet**: [`docs/03-RECORDING-CHEATSHEET.md`](docs/03-RECORDING-CHEATSHEET.md)
- **GitHub Settings Click-by-Click**: [`docs/04-GITHUB-SETTINGS-GUIDE.md`](docs/04-GITHUB-SETTINGS-GUIDE.md)
- **Visual Slides & Diagrams**: [`docs/slides.html`](docs/slides.html) (open in your browser — press `←` / `→` to navigate, `N` to toggle speaker notes)

- **Live Demo URLs** (on Altare Sandbox):
  - Staging: `http://nl-ams05.altare.global:28816`
  - Production: `http://nl-ams05.altare.global:26436`
- **Production & Security Highlights**:
  - Multi-stage Docker image (`USER node`, `HEALTHCHECK`) built, scanned by **Trivy**, and pushed to **GHCR** (`sha-<7chars>` & SemVer tags)
  - Atomic symlink Node.js releases on Altare Sandbox via [`scripts/deploy-node-release.sh`](scripts/deploy-node-release.sh) (plus [`scripts/deploy-remote.sh`](scripts/deploy-remote.sh) Docker VPS variant for KVM servers with `dockerd`)
  - Least-privilege `permissions:` per workflow & job, CodeQL SAST, Dependabot weekly updates
  - Environment protection & manual approval gate before shipping to port `26436`
  - Automatic rollback on failed `/health` smoke test + manual `Rollback Production` workflow
