# Chapter 7 — CD to VPS (`altare`), Staging & Approvals (`01:32 – 01:50`)

**Duration**: ~18 minutes  
**Assets**: GitHub Settings (Secrets & Environments) + VS Code (`.github/workflows/cd.yml`, `scripts/deploy-node-release.sh`, `scripts/deploy-remote.sh`) + GitHub Actions tab + Live Browser (`:28816` staging & `:26436` prod) + Terminal (`ssh altare`)

---

## [01:32 – 01:37] Setting Up SSH Secrets & Environments Safely

`[CAMERA]`

يا شباب، دلوقتي هنوصل الـ GitHub Actions بتاعنا بسيرفر Linux حقيقي (**`altare`** — `nl-ams05.altare.global`) عن طريق SSH!

*(وقفة هندسية واقعية جداً بتحصل مع كل DevOps Engineer:*
السيرفر بتاعنا ده **Altare Sandbox** — يعني container بيشتغل من غير systemd ومن غير صلاحيات nested Docker daemon. فلو جربنا نشغل `dockerd` جواه مش هيشتغل!
طب المهندس الشاطر يعمل إيه؟ **يوقف؟** لا طبعاً!
1. الـ **CI** على GitHub Actions لسه بيبني الـ **Docker image** الكاملة، ويفحصها بـ **Trivy**، ويرفعها على **GHCR**!
2. والـ **CD** بتبعت الـ **release tarball** الثابتة (`dist/`, `public/`, `package.json`, `package-lock.json`, `.env.release`) على `altare` وتعمل **Atomic Symlink Release Deployment** بـ `scripts/deploy-node-release.sh` — نفس الأسلوب اللي بيشتغل بيه Capistrano و Vercel وكتير من سيرفرات الإنتاج الحقيقية!
3. وكمان حاططلك **`scripts/deploy-remote.sh`** في الـ repo عشان لو استأجرت KVM VPS كامل (زي Hetzner أو DigitalOcean) تقدر تبدل السطرين وتشغل Docker هناك فوراً!*)

`[SCREEN: Browser — GitHub Settings -> Secrets and variables -> Actions]`

أنا ضفت الـ Secrets دي قبل التسجيل (عمرنا ما نستخدم مفتاح SSH الشخصي — عملنا **dedicated deploy key** مخصوص للـ CI/CD):
- **`SSH_HOST`**: `nl-ams05.altare.global`
- **`SSH_USER`**: `root`
- **`SSH_PORT`**: `26433`
- **`SSH_PRIVATE_KEY`**: المفتاح الخاص بتاع الـ deploy.
- **`DISCORD_WEBHOOK_URL`**: (اختياري) رابط webhook للتنبيهات.

وتحت **Variables** ضفنا:
- **`PUBLIC_APP_URL`**: `http://nl-ams05.altare.global:26436`

`[SCREEN: Browser — GitHub Settings -> Environments]`

دلوقتي بص على الجمال في **Environments** — عندنا بيئتين **لايف في المتصفح**:
1. **`staging`**: `http://nl-ams05.altare.global:28816` — من غير approval، بتتحدث أوتوماتيك مع كل merge على `main`!
2. **`production`**: `http://nl-ams05.altare.global:26436` — فعّلنا عليها **`Required reviewers`** وحطينا اسمي، فبتقف وتستنى موافقة بشرية قبل ما تلمس بورت `26436`!

---

## [01:37 – 01:44] Walking Through `.github/workflows/cd.yml` & Atomic Symlinks

`[SCREEN: VS Code — open .github/workflows/cd.yml and scripts/deploy-node-release.sh]`

تعالوا نشوف **4 خطوات** جوه `.github/workflows/cd.yml`:

1. فوق خالص:
```yaml
concurrency:
  group: cd-main
  cancel-in-progress: false
```
هنا **`cancel-in-progress: false`** — ممنوع تقطع deploy في النص!

2. **Job 1: `build-and-scan`**
   - بتحسب `short_sha` و `image_tag=sha-xxxxxxx` و `app_version`.
   - بتبني `release.tar.gz` جواها `dist/` و `public/` و `package.json` و `package-lock.json` و `.env.release` (فيه `APP_VERSION` و `GIT_SHA`)، وبترفعها كـ **artifact**.
   - **وفي نفس الوقت** بتبني الـ **Docker image**، بتفحصها بـ **Trivy** (لو في ثغرة Critical/High ليها حل، **كل اللي بعدها بيقف!**)، وبترفعها على **GHCR**!

3. **Job 2: `deploy-staging` (`:28816`)**
   - بتستخدم **`actions/download-artifact@v8`** تنزل نفس الـ `release.tar.gz` بالظبط.
   - بـ **`appleboy/scp-action@v1`** بتبعت الـ tarball و `deploy-node-release.sh` للسيرفر.
   - بـ **`appleboy/ssh-action@v1.2.3`** بتشغل `deploy-node-release.sh deploy staging <tag> 28816 <tarball>`.

   *بص الفكرة العبقرية جوه `deploy-node-release.sh`:*
   ```
   /opt/sprout-up/production/
     releases/
       sha-a1b2c3d/
       v1.0.0/
       v1.1.0/
     current -> releases/v1.1.0
     previous -> releases/v1.0.0
     app.pid
     app.log
   ```
   كل release في فولدر مستقل وثابت! بنعمل symlink swap على `current`، نشغل Node بـ `setsid nohup ... </dev/null >> app.log 2>&1 &` (عشان الـ SSH session متعلّقش!)، ونضرب **`/health`** لحد 15 محاولة!
   ولو الـ `/health` فشل؟ **Auto-Rollback**: السكريبت نفسه بيرجع `current` لـ `previous` ويشغّل النسخة القديمة فوراً ويطلع `exit 1` عشان GitHub يبعتلك إنذار!

4. **Job 3: `deploy-production` (`:26436`)**
   - واقفة عند **`environment: production`** مستنية زرار الـ Approve!
   - نفس السكريبت بالظبط، على بورت **`26436`**!

5. **Job 4: `notify`**
   - على الـ job: `if: always()`، وعلى الـ step: `if: env.DISCORD_WEBHOOK_URL != ''` (معلومة مهمة: GitHub Actions مش بتسمح باستخدام `env.` جوه الـ `if:` على مستوى الـ job — لازم على مستوى الـ step!) عشان التنبيه يوصلك **في النجاح وفي الفشل**!

---

## [01:44 – 01:50] Live Deployment — Two Tabs Side by Side!

`[SCREEN: Browser — GitHub repo -> Actions tab -> CD workflow]`

`[PAUSE: 15s — watch build-and-scan finish, then deploy-staging turns green]`

يلا نتفرج على السحر بعنينا:
1. `Build, Scan & Push`: **✓ خضراء!**
2. `Deploy to Staging (altare :28816)`: **✓ خضراء!**
3. **`Deploy to Production (altare :26436)`**: **🟡 WAITING!**

دلوقتي افتح تابين جنب بعض:
- **Staging**: `http://nl-ams05.altare.global:28816` → **متحدثة فعلاً** وبتقول `STAGING` والـ SHA الجديد!
- **Production**: `http://nl-ams05.altare.global:26436` → **لسه على النسخة القديمة** لإنك لسه مدوستش Approve!

`[SCREEN: Browser — click Review deployments -> Approve and deploy]`

ندوس **`Review deployments`** ← نعلم على `production` ← **`Approve and deploy`**!

`[PAUSE: 10s — wait for deploy-production and notify to turn green]`

نعمل Refresh على **`http://nl-ams05.altare.global:26436`**…
**أهيه لايف قدامكم!**
- **`✓ Healthy & Ready`**
- **Environment**: **`PRODUCTION`**
- **Deployed Version** & **Git Commit SHA** متطابقين مع GitHub بالظبط!

وللتأكيد من جوه السيرفر بـ SSH:

`[COMMAND]`
```bash
ssh altare "ls -la /opt/sprout-up/staging /opt/sprout-up/production"
ssh altare "curl -s http://127.0.0.1:28816/health; echo; curl -s http://127.0.0.1:26436/health"
```

كده عندك **staging** و **production** لايف، مع Docker/Trivy/GHCR في الـ CI، ومع symlink rollback على السيرفر! يلا نقفل الكورس في Chapter 8 بـ **SemVer Releases** و **Discord** و **1-Click Rollback**!
