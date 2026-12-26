# Chapter 7 — CD to VPS (`altare`), Staging & Approvals (`01:32 – 01:50`)

**Duration**: ~18 minutes  
**Assets**: GitHub Settings (Secrets & Environments) + VS Code (`.github/workflows/cd.yml`) + GitHub Actions tab + Live Browser (`http://<ALTARE_IP>:26436`) + Terminal (`ssh altare`)

---

## [01:32 – 01:37] Setting Up SSH Secrets & Environments Safely

`[CAMERA]`

يا شباب، دلوقتي هنوصل الـ GitHub Actions بتاعنا بسيرفر Linux حقيقي (**`altare`**) عن طريق SSH.

*(قبل ما نوري أي شاشة، نصيحة ذهبية لكل واحد بيسجل أو شغال في تيم:)*
**عمرك ما تستخدم الـ SSH key الشخصي بتاعك في GitHub Secrets!**
بنعمل **dedicated deploy key** مخصوص للـ CI/CD (المشروحة بالتفصيل في `docs/02-SERVER-SETUP-ALTARE.md`) عشان لو حبيت تلغي صلاحية السيرفر في أي لحظة تمسح سطر واحد من `authorized_keys` وإنت لسه داخل عادي!

`[SCREEN: Browser — GitHub Settings -> Secrets and variables -> Actions]`

أنا ضفت الـ Secrets دي قبل التسجيل (طبعاً GitHub بيخفي قيمتها للأبد — محدش يقدر يرجع يقراها حتى إنت!):
- **`SSH_HOST`**: عنوان السيرفر.
- **`SSH_USER`**: اسم المستخدم على السيرفر.
- **`SSH_PORT`**: بورت SSH.
- **`SSH_PRIVATE_KEY`**: المفتاح الخاص بتاع الـ deploy.
- **`DISCORD_WEBHOOK_URL`**: (اختياري) رابط webhook عشان يبعتلنا تنبيه على Discord لما الـ deploy تخلص أو تفشل!

وتحت **Variables** (مش سرية) ضفنا:
- **`PUBLIC_APP_URL`**: رابط الموقع الخارجي على بورت **`26436`**.

`[SCREEN: Browser — GitHub Settings -> Environments]`

دلوقتي شوفوا الـ **Environments** — دي الحتة اللي بتطبق مفهوم **Continuous Delivery** اللي شرحناه في أول الكورس!
عملنا بيئتين:
1. **`staging`**: من غير approval — أي كود يدخل `main` ويتفحص بـ Trivy، ينزل أوتوماتيك على staging جوه السيرفر!
2. **`production`**: فعّلنا عليها **`Required reviewers`** وحطينا اسمي — يعني الـ job بتاعة الـ production **هتقف وتستنى موافقة بشرية** قبل ما تلمس بورت `26436`!

*(تفصيلة هندسية حلوة ليكم:* إحنا على السيرفر فاتحين بورت واحد خارجي للعرض وهو **`26436`**. فبدل ما نفتح بورت تاني على الفاضي، خلينا **staging** يشتغل على `127.0.0.1:26435` يعني جوه السيرفر بس (loopback)، وبنختبره بـ `curl` من جوه الـ SSH session! أما **production** شغال على `0.0.0.0:26436` فمتاح في المتصفح قدام العالم كله! ده بالظبط تفكير المهندس الشاطر: قلل البورتات المفتوحة للإنترنت قدر الإمكان!*)

---

## [01:37 – 01:44] Walking Through `.github/workflows/cd.yml`

`[SCREEN: VS Code — open .github/workflows/cd.yml]`

تعالوا نراجع ملف `.github/workflows/cd.yml` بسرعة عشان كل سطر فيه يثبت في دماغك:

1. فوق خالص:
```yaml
concurrency:
  group: cd-main
  cancel-in-progress: false
```
فاكر الفرق عن `ci.yml`؟ هنا **`cancel-in-progress: false`**! لو اتنين deploys جم ورا بعض، التانية تستنى الأولى تخلص — **ممنوع تقطع deploy في النص!**

2. **Job 1: `build-and-scan`**
   - بتحسب `short_sha` و `image_tag=sha-xxxxxxx` و `image_name` (lowercase).
   - بتبني الـ Docker image محلياً بـ `APP_VERSION` و `GIT_SHA` جواها.
   - بتشغل **Trivy** — لو فيها ثغرة Critical/High ليها حل، **كل اللي بعدها بيقف!**
   - بتعمل `login` لـ GHCR وترفع الصورتين: `sha-xxxxxxx` (الثابتة) و `staging-latest`.
   - وبتصدر الـ `outputs` عشان الـ jobs اللي بعدها تعرف أنهي tag بالظبط تسحبه!

3. **Job 2: `deploy-staging`**
   - `needs: build-and-scan` و `environment: staging`.
   - بتستخدم `appleboy/ssh-action@v1.2.3`.
   - بتعمل `docker login ghcr.io` مؤقت بالـ token عن طريق `--password-stdin` (أأمن بكتير من `-p` عشان الـ password متبانش في `ps`!) وبعدين حطينا **`trap 'docker logout ghcr.io' EXIT`** عشان أول ما السكريبت يخلص — حتى لو فشل — يمسح الـ login من السيرفر فوراً!
   - بتعمل `docker pull`، تشيل الـ container القديم، تشغل `sprout-up-staging` على `127.0.0.1:26435` بـ `--read-only` و `--tmpfs /tmp` و `--security-opt no-new-privileges:true`!
   - وبعدين **smoke test loop**: بتخبط على `http://127.0.0.1:26435/health` لحد 15 مرة وتستنى `"status":"ok"`. لو مردّش، بتطبع آخر 40 سطر logs وتفشل الـ job **قبل ما نقرب من الـ production أصلاً!**

4. **Job 3: `deploy-production`**
   - `needs: [build-and-scan, deploy-staging]` و `environment: name: production`.
   - الأول بتحفظ اسم الصورة القديمة اللي شغالة حالياً في `PREV_IMAGE`!
   - تشغل الصورة الجديدة على `0.0.0.0:26436` وتعمل `check_health`.
   - **بص السحر هنا — Auto-Rollback!**
     ```bash
     if ! check_health; then
       echo "Production healthcheck failed — rolling back!"
       if [[ -n "${PREV_IMAGE}" && "${PREV_IMAGE}" != "${IMAGE_FULL}" ]]; then
         start_app "${PREV_IMAGE}"
         check_health || true
       fi
       exit 1
     fi
     ```
     يعني لو الصورة الجديدة وقعت وقت التشغيل أو فيها bug بتمنع `/health` يرد… **السكريبت نفسه في ثواني بيرجع الـ container القديم يشتغل تاني**, وبيخلي الـ GitHub Action **حمراء** عشان يوصلك إنذار! السايت ميفضلش واقع!

5. **Job 4: `notify`**
   - `if: always() && env.DISCORD_WEBHOOK_URL != ''`
   - كلمة **`if: always()`** مهمة جداً: لإن لو `deploy-production` فشلت، GitHub في العادي بتعمل skip لأي job بعدها! إحنا عايزين الإشعار ييجي **في النجاح وفي الفشل** — بالذات في الفشل!

---

## [01:44 – 01:50] Live Deployment & Watching Port `26436` Update!

`[SCREEN: VS Code — add a visible course in src/data/courses.ts or commit cd.yml]`

يلا نشوف ده بيحصل قدام عنينا لايف!
هنعمل commit و push (عبر PR طبعاً عشان `main` محمية!) لـ `cd.yml` وكل ملفات الـ Docker والأمان.

`[SCREEN: Browser — GitHub repo -> Actions tab -> CD workflow]`

`[PAUSE: 15s — watch build-and-scan finish (Trivy green, GHCR pushed), then deploy-staging turns green]`

الله! بصوا على الـ pipeline دلوقتي:
1. `Build, Scan & Push Image`: **✓ خضراء** — بنت الصورة، عدت من Trivy، ورفعتها على GHCR.
2. `Deploy to Staging (altare loopback 26435)`: **✓ خضراء** — نزلت على `altare` وعدت الـ `/health` smoke test!
3. **`Deploy to Production (altare port 26436)`**: **🟡 WAITING (صفراء)!** مستنية موافقتك إنت!

هتلاقي زرار فوق اسمه **`Review deployments`**.
نضغط عليه ← نعلم على `production` ← ممكن نكتب comment زي `"Staging verified, shipping to Sprout Up learners!"` ← وندوس **`Approve and deploy`**!

`[PAUSE: 10s — wait for deploy-production and notify to turn green]`

**أخضر بالكامل!**
ودلوقتي اللحظة الحاسمة — نفتح التاب التانية في المتصفح ونعمل refresh على **`http://<ALTARE_IP>:26436`**.

`[SCREEN: Browser — http://<ALTARE_IP>:26436]`

بصوا قدامكم:
- **`✓ Healthy & Ready`**
- **Environment**: **`PRODUCTION`**
- **Deployed Version**: `0.0.0-sha.xxxxxxx`
- **Git Commit SHA**: نفس رقم الـ commit اللي على GitHub بالظبط!
- **والكورسات كلها شغالة لايف على الإنترنت!**

وخلينا نتأكد كمان من جوه السيرفر بـ SSH:

`[COMMAND]`
```bash
ssh altare "docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
```

أهو قدامك: الاتنين containers شغالين جنب بعض نضافة وأمان:
- `sprout-up-staging` على `127.0.0.1:26435->3000`
- `sprout-up-prod` على `0.0.0.0:26436->3000`

لو وقفت الكورس هنا بس، إنت بقيت سابق 80% من المتخرجين الجدد.
بس إحنا لسه فاضلنا 12 دقيقة في Chapter 8 نكمّل بيهم التاتش الاحترافي الأخير: **SemVer Releases**، **Discord Alert**، **1-Click Rollback**، و **Reusable Workflows**!
