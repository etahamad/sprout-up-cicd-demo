# Helper script to prepare local Git demo branches for Sprout Up CI/CD recording.
# Does NOT push anything or modify any remote. Run from the repo root after `git init`.

$ErrorActionPreference = "Stop"

if (-not (Test-Path ".git")) {
  Write-Host "No .git directory found. Run 'git init -b main' and make your initial commit first." -ForegroundColor Yellow
  exit 1
}

$status = git status --porcelain
if ($status) {
  Write-Host "Working tree has uncommitted changes. Commit or stash them first." -ForegroundColor Yellow
  exit 1
}

Write-Host "Current branches:"
git branch -a

Write-Host ""
Write-Host "Suggested live-recording branch flow:" -ForegroundColor Green
Write-Host "  1. git checkout -b feat/broken-test    # break slugifyTitle test to show red PR check"
Write-Host "  2. git checkout -b feat/add-devops-101 # clean feature PR (passes CI -> merge -> CD deploys)"
Write-Host "  3. git tag v1.0.0 && git push origin v1.0.0"
Write-Host "  4. git tag v1.1.0 && git push origin v1.1.0"
Write-Host "  5. Trigger 'Rollback Production' workflow with image_tag = 1.0.0"
