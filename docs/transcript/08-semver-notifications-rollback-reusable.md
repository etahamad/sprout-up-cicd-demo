# Chapter 8 — SemVer Releases, Alerts, Rollback & Reusable CI (`01:50 – 02:02`)

**Duration**: ~12 minutes  
**Assets**: `docs/slides.html` (Slides 9 & 10) + VS Code (`release.yml`, `rollback.yml`, `reusable-node-ci.yml`, `src/data/courses.ts`) + GitHub Releases & Actions + Discord + Live Browser (`:26436`)

---

## [01:50 – 01:54] SemVer Tags & Automated GitHub Releases (`release.yml`)

`[SCREEN: docs/slides.html — Slide 9: SemVer Tags & 30-Second Rollbacks]`

على أرض الواقع، فرق التطوير مش بتقول للعملاء "إحنا رفعنا `sha-a82b41c`." بنستخدم **Semantic Versioning (SemVer)**: **`vMAJOR.MINOR.PATCH`**:
- **PATCH (`1.0.1`)**: تصليح bug من غير تغيير في الاستخدام.
- **MINOR (`1.1.0`)**: feature جديدة متوافقة مع القديم (زي إضافة كورس جديد).
- **MAJOR (`2.0.0`)**: تغيير جذري ممكن يكسر الكود القديم (breaking change).

`[SCREEN: VS Code — open .github/workflows/release.yml]`

بص ملف `release.yml` بتاعنا بيشتغل إمتى:
```yaml
on:
  push:
    tags:
      - "v*.*.*"
```
أول ما تعمل `git tag v1.0.0` وتعمل `git push origin v1.0.0`:
1. `docker/metadata-action@v6` بتطلع أوتوماتيك 3 tags للصورة على GHCR: `1.0.0` و `1.0` و `latest`.
2. بتبني `sprout-up-v1.0.0.tar.gz` وتبني وتدفع Docker image بـ `APP_VERSION=v1.0.0`.
3. `softprops/action-gh-release@v3` بتفتحلك صفحة **GitHub Release** رسمية وفيها **auto-generated release notes** ومرفق معاها ملف `sprout-up-v1.0.0.tar.gz`!
4. وتنزل `v1.0.0` على production (`http://nl-ams05.altare.global:26436`) بعد الـ approval!

يلا نجرب `v1.0.0` حالاً!

`[COMMAND]`
```powershell
git checkout main
git pull
git tag v1.0.0
git push origin v1.0.0
```

`[PAUSE: 15s — approve production in Actions, then check Releases tab & refresh :26436]`

شوفوا! صفحة **Releases** بقى فيها `v1.0.0` منسقة لوحدها، وبورت `26436` بقى مكتوب عليه **`v1.0.0`**!

دلوقتي يلا نضيف feature جديدة عشان نجرب `v1.1.0` وبعدين نعمل **rollback** قدامكم!
نضيف كورس جديد في `src/data/courses.ts` اسمه **`Kubernetes 101`** (من خلال PR سريع أو commit للتجربة)، ونعمل tag `v1.1.0` ونعمله push.

`[COMMAND]`
```powershell
git tag v1.1.0
git push origin v1.1.0
```

`[PAUSE: 15s — approve production, refresh :26436 to show v1.1.0 + Kubernetes 101]`

أهي! الصفحة بتقول **`v1.1.0`** وكورس **`Kubernetes 101`** ظاهر لايف!

---

## [01:54 – 01:57] Discord Notifications & 1-Click Rollback (`rollback.yml`)

`[SCREEN: Browser — Discord channel showing Sprout Up CD notification]`

بصوا كمان على Discord — أول ما الـ deploy خلص، وصلت رسالة أوتوماتيك فيها اسم الـ repo، وحالة الـ deploy (`success`)، ورقم الـ image tag، ولينك مباشر للـ GitHub Actions run!

*(وهنا نعيد التنبيه المهم: استخدمنا `jq -n --arg` مع `env:` عشان عمرنا ما نبعت بيانات مش موثوقة مباشرة جوه JSON string أو command line!)*

ودلوقتي… تخيل إننا اكتشفنا فجأة إن **`v1.1.0`** فيها bug خطيرة في الـ production! **المفروض تقعد ترقع الكود وترفع fix جديد؟**
لا! **الأول رجّع الموقع يشتغل للـ users فوراً (Rollback)، وبعدين ابقى صلّح براحتك على جهازك!**

`[SCREEN: VS Code — open .github/workflows/rollback.yml]`

بص ملف `rollback.yml`:
- بيشتغل بـ `workflow_dispatch` وبيطلب منك input واحد بس: **`release_tag`**.
- بيفحصه بالـ regex (`^[a-zA-Z0-9._-]+$`) عشان محدش يدخل رموز غريبة في الـ shell.
- وبنفس `concurrency: cd-main` عشان ميتصادمش مع أي deploy تاني شغال.

`[SCREEN: Browser — Actions -> Rollback Production -> Run workflow]`

نكتب `release_tag`: **`v1.0.0`** → ندوس **Run workflow** → نوافق على `production`!

`[PAUSE: 10s — watch rollback finish and refresh http://nl-ams05.altare.global:26436]`

اعمل Refresh لبورت **`26436`**…
**شوفوا بعينيكم!**
- النسخة رجعت فوراً لـ **`v1.0.0`**!
- والـ Git SHA رجع بتاع **`v1.0.0`**!
- وكورس `Kubernetes 101` اختفى — من غير ما نلمس سطر كود واحد ومن غير ما نعمل build من الأول! الـ symlink اتبدل والـ process اتعاد تشغيله في ثواني!

ده معنى كلمة **Immutable Artifacts + Fast Rollback**.

---

## [01:57 – 01:59] Bonus Pro Move: Reusable Workflows (`reusable-node-ci.yml`)

`[SCREEN: VS Code — open .github/workflows/reusable-node-ci.yml]`

آخر حتة تكنيكال سريعة عشان لما تدخل شركة كبيرة متتفاجئش:
تخيل إن شركة عندها 20 microservice كلهم Node.js + TypeScript. هتنسخ `ci.yml` عشرين مرة؟ لو غيرت Node 22 لـ 24 هتلف تعدل 20 repo؟

طبعاً لا! GitHub Actions فيها **`workflow_call`** — يعني **Reusable Workflow** بتكتبها مرة واحدة في repo مركزي، وأي مشروع تاني يناديها في 5 سطور بس:

```yaml
jobs:
  ci:
    uses: etahamad/sprout-up-cicd-demo/.github/workflows/reusable-node-ci.yml@main
    with:
      node-version: "22"
      run-coverage: true
```

مبدأ **DRY** اللي اتعلمناه في البرمجة (Don't Repeat Yourself) — نفس الكلام بالظبط جوه الـ CI/CD!

---

## [01:59 – 02:02] Fresh Grad Career Tips & Sprout Up Wrap-Up

`[SCREEN: docs/slides.html — Slide 10: Ready for Your First Technical Interview]`

`[CAMERA]`

يا شباب، إحنا النهاردة في ساعتين بس بنينا حاجة لو حطيتها في الـ CV بتاعك وعلى GitHub بجد… هتفرقك عن 90% من الناس اللي بتقدم على نفس الوظيفة:
- CI كامل بـ lint و typecheck و matrix tests و caching و artifacts و audit.
- Branch protection و PR workflow حقيقية.
- Multi-stage Docker image محمية (non-root) على GHCR بـ immutable SHA tags.
- 3 طبقات أمان: Trivy و CodeQL و Dependabot + least-privilege permissions.
- Deploy حقيقي عن طريق SSH على سيرفر لايف (`altare`، بورت `26436`) بـ Staging و Manual Approval و Auto-Rollback.
- SemVer tags و GitHub Releases و Discord Alerts و 1-click Rollback و Reusable Workflows.

**تحدي عملي ليك بعد ما تقفل الفيديو:**
1. اعمل Fork للـ repo ده على حسابك.
2. غير الداتا بتاعة الكورسات باسم مشروع التخرج بتاعك أو فكرة مشروع جديد.
3. سيب في تاريخ الـ PRs واحد فيه check أحمر واتصلح لـ check أخضر — ده حرفياً أحلى دليل للـ recruiter إنك بتفهم CI/CD فعلاً مش نسخ ولصق!
4. وحط CI badge أخضر فوق الـ `README.md`.

ولو حابب تكمل المستوى اللي بعده لوحدك، دي المواضيع الجاية اللي أنصحك تقرأ عنها:
- تشغيل **PostgreSQL** و **Redis** جوه GitHub Actions باستخدام **`services:`**.
- وضع **Nginx** reverse proxy قدام الكونتينر مع **HTTPS (Let's Encrypt)** بدل البورت المكشوف.
- **OIDC keyless authentication** بدل ما تخزن long-lived cloud keys جوه AWS أو GCP أو Azure.
- **Blue-Green** و **Canary Deployments** ومقدمة في **Kubernetes**.

شكراً جداً إنكم كملتوا الساعتين معايا على **Sprout Up**. لو الكورس فادك، جرب تعمل الـ pipeline بإيدك ومتكتفيش بالفرجة… وأشوفكم في الكورس الجاي إن شاء الله. سلام!
