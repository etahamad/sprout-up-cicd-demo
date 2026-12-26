# Chapter 8 — Live Deploy: Staging → Approve → Production (`01:36 – 01:50`)

**Duration**: ~14 minutes  
**Goal**: Explain live deployment simply first (*upload → restart → healthcheck*), watch **Staging `:28816`** and **Production `:26436`** side by side, click **Approve**, and *only then* explain the symlink trick that makes rollbacks instant!  
**Assets**: GitHub Settings (Secrets & Environments) + VS Code (`.github/workflows/cd.yml`, `scripts/deploy-node-release.sh`) + Actions tab + Live Browser (`:28816` & `:26436`)

---

## [01:36 – 01:39] The Simple Mental Model First

`[CAMERA]`

إنسى أي تفاصيل معقدة دلوقتي. عملية الـ **Deploy** على السيرفر عبارة عن **3 خطوات بس**:
1. نبعت النسخة الجاهزة (`release.tar.gz`) للسيرفر بـ SSH.
2. نوقف النسخة القديمة ونشغل الجديدة.
3. نخبط على **`/health`** نتأكد إنها صاحية وبترد `"status":"ok"`!

*(وملاحظة صريحة ومفيدة عن السيرفر بتاعنا `altare`: ده **Altare Sandbox** من غير صلاحية تشغيل Docker daemon جواه. فعملنا أحسن حل عملي: الـ **CI** على GitHub لسه بيبني ويفحص ويرفع الـ **Docker image** على GHCR، والـ **CD** بيشغّل النسخة الجاهزة من Node مباشرة على `altare`! ولو إنت مأجر VPS كامل بـ Docker زي Hetzner أو DigitalOcean، هتلاقي `scripts/deploy-remote.sh` جاهز ليك في الـ repo!)*

---

## [01:39 – 01:43] Secrets & Environments on GitHub

`[SCREEN: Browser — GitHub Settings -> Secrets and variables -> Actions]`

حطينا بيانات الاتصال في **Secrets** (بـ dedicated deploy key مش مفتاحك الشخصي!):
- `SSH_HOST`: `nl-ams05.altare.global`
- `SSH_USER`: `root`
- `SSH_PORT`: `26433`
- `SSH_PRIVATE_KEY`: المفتاح الخاص بتاع الـ deploy
- Variable `PUBLIC_APP_URL`: `http://nl-ams05.altare.global:26436`

`[SCREEN: Browser — GitHub Settings -> Environments]`

وعندنا بيئتين لايف في المتصفح:
- **`staging`** (`http://nl-ams05.altare.global:28816`): تتحدث أوتوماتيك مع كل merge على `main`!
- **`production`** (`http://nl-ams05.altare.global:26436`): عليها **`Required reviewers`** (أنا) — يعني **لازم أدوس Approve الأول!**

*(فاكر؟ لازم `concurrency: cancel-in-progress: false` في `cd.yml` عشان ممنوع نقطع deploy في نصها! وكمان في خطوة `notify` خلينا `if: env.DISCORD_WEBHOOK_URL != ''` على مستوى الـ step مش الـ job — دي قاعدة في GitHub Actions!)*

---

## [01:43 – 01:48] Live Side-by-Side Deploy!

`[SCREEN: Browser — Actions tab (CD) + two tabs: :28816 and :26436]`

اعمل تعديل صغير واضح في `src/data/courses.ts` (مثلاً ضيف كورس جديد) وادخله على `main` عن طريق PR.

`[PAUSE: 15s — watch Build, Scan & Push finish, then Deploy to Staging turn green]`

**وقف هنا وشوف المنظر الرهيب ده:**
- **تاب Staging (`:28816`)**: اتحدثت لوحدها وبتقول **`STAGING`** والـ **SHA الجديد**!
- **تاب Production (`:26436`)**: **لسه على النسخة القديمة!** لإن `Deploy to Production` واقفة **صفراء (Waiting for approval)**!

نضغط **`Review deployments`** ← نعلم على **`production`** ← **`Approve and deploy`**!

`[PAUSE: 15s — wait for Deploy to Production to finish green]`

نعمل Refresh لتـاب **Production (`:26436`)**… **أهيه لايف قدامكم على الإنترنت!**

---

## [01:48 – 01:50] Why We Put Each Release in Its Own Folder (Symlink Trick)

`[SCREEN: VS Code — briefly show the folder tree & scripts/deploy-node-release.sh]`

سؤال سريع في دقيقتين: بدل ما نمسح الملفات القديمة كل deploy، سكريبت `scripts/deploy-node-release.sh` بيعمل حركة ذكية جداً:

```text
/opt/sprout-up/production/
  releases/
    sha-fa25cb3/
    sha-65d849a/
  current  -> releases/sha-65d849a
  previous -> releases/sha-fa25cb3
```

كل نسخة بتفضل محفوظة في فولدرها المستقل! فلو **`/health`** فشلت بعد أي deploy:
- السكريبت **بيرجع `current` لـ `previous` لوحده فوراً (Auto-Rollback)**، ويشغّل النسخة القديمة، ويخلي الـ GitHub Action حمراء عشان يوصلك إنذار!
- ولو إحنا حبينا نرجع بإيدينا بعد شوية؟ **بياخد ثانيتين!**

وده اللي هنشوفه لايف حالاً في Chapter 9 الأخير!
