# Chapter 9 — SemVer Releases, 1-Click Rollback, Alerts & Wrap-Up (`01:50 – 02:02`)

**Duration**: ~12 minutes  
**Goal**: Ship `v1.0.0` → `v1.1.0`, receive Discord alert, roll back in seconds, tease Reusable Workflows as a next step, and close with fresh-grad career tips!  
**Assets**: `docs/slides.html` (Slides 12 & 13) + VS Code (`release.yml`, `rollback.yml`, `reusable-node-ci.yml`) + GitHub Releases/Actions + Discord + Live Browser (`:26436`)

---

## [01:50 – 01:54] SemVer Releases (`v1.0.0` → `v1.1.0`)

`[SCREEN: docs/slides.html — Slide 12: SemVer Tags & 30-Second Rollbacks]`

الفرق مش بتقول للعملاء "رفعنا `sha-65d849a`." بنستخدم **SemVer**: **`vMAJOR.MINOR.PATCH`**:
- `PATCH` (`1.0.1`): تصليح bug.
- `MINOR` (`1.1.0`): feature جديدة متوافقة مع القديم.
- `MAJOR` (`2.0.0`): تغيير جذري ممكن يكسر القديم.

`[SCREEN: VS Code — open .github/workflows/release.yml]`

ملف `release.yml` بيشتغل أول ما تعمل push لأي tag بشكل `v*.*.*`:
1. بيبني الـ Docker image ويرفعها على GHCR بـ tags: `1.0.0` و `1.0` و `latest`.
2. بيبني `sprout-up-v1.0.0.tar.gz` ويفتح **GitHub Release** رسمية مع **auto-generated release notes** ومرفق الـ `.tar.gz`!
3. وبعد الـ approval ينزلها على **`http://nl-ams05.altare.global:26436`**.

يلا نجرب `v1.0.0` ← نضيف `"Kubernetes 101"` في `src/data/courses.ts` ← ونجرب `v1.1.0`:

`[COMMAND]`
```bash
git tag v1.0.0 && git push origin v1.0.0
# (بعد ما تخلص وتوافق عليها، ضيف كورس Kubernetes 101 عن طريق PR، وبعدين:)
git tag v1.1.0 && git push origin v1.1.0
```

`[PAUSE: 15s — approve production, refresh :26436 to show v1.1.0 + Kubernetes 101]`

أهي على بورت `26436`: **`v1.1.0`** وكورس **`Kubernetes 101`** ظاهرين لايف!

---

## [01:54 – 01:58] Discord Alert & 1-Click Rollback!

`[SCREEN: Browser — Discord channel]`

*(ولو ضفت `DISCORD_WEBHOOK_URL` في Secrets، هتلاقي رسالة وصلت أوتوماتيك بحالة الـ deploy والـ release ولينك الـ Actions run — عشان `if: always()` بتبعت في النجاح وفي الفشل!)*

ودلوقتي السيناريو الواقعي: **اكتشفنا bug في `v1.1.0`!**
**القاعدة الذهبية: الأول رجّع الموقع للـ users فوراً (Rollback)، وبعدين صلّح على مهلك!**

`[SCREEN: Browser — Actions -> Rollback Production -> Run workflow]`

بص قد إيه `rollback.yml` سهل:
- بنكتب `release_tag`: **`v1.0.0`** → ندوس **Run workflow** → نوافق على `production`!

`[PAUSE: 10s — refresh http://nl-ams05.altare.global:26436]`

اعمل Refresh على **`26436`**…
- النسخة رجعت فوراً لـ **`v1.0.0`**!
- الـ Git SHA رجع بتاع **`v1.0.0`**!
- وكورس `Kubernetes 101` اختفى — **في ثواني، ومن غير build جديد ومن غير لمس سطر كود!**

---

## [01:58 – 02:02] Bonus Teaser, Interview Tips & Sprout Up Outro

`[SCREEN: VS Code — glance briefly at .github/workflows/reusable-node-ci.yml]`

*(Bonus لمحة سريعة في دقيقة: لو دخلت شركة عندها 20 مشروع Node، بتكتب الـ CI مرة واحدة بـ `workflow_call` في `reusable-node-ci.yml` وباقي المشاريع تناديها في 5 سطور!)*

`[SCREEN: docs/slides.html — Slide 13: Ready for Your First Technical Interview]`

`[CAMERA]`

يا شباب، افتكروا إحنا بدأنا فين ووصلنا فين:
بدأنا بملف `echo` من 17 سطر → بقى عندنا CI كاملة → Branch Protection → 3-stage Docker + Trivy + GHCR → CodeQL + Dependabot → Staging `:28816` → Approval → Production `:26436` → SemVer Releases → و 1-click Rollback!

**تحدي عملي ليك بعد الكورس:**
1. اعمل Fork للـ repo ده على حسابك.
2. غير الكورسات لبيانات مشروعك أو مشروع التخرج.
3. سيب في تاريخك PR واحدة فيها check أحمر واتصلحت لأخضر — أحلى إثبات للـ recruiter إنك فاهم مش ناسخ!

**مواضيع تكمل بيها المستوى اللي بعده:**
- `services:` لتشغيل PostgreSQL / Redis جوه الـ CI
- Nginx reverse proxy + HTTPS (Let's Encrypt)
- OIDC keyless auth للـ Cloud (AWS / GCP / Azure)
- Blue-Green / Canary Deployments و Kubernetes

شكراً جداً إنكم كملتوا الكورس معايا على **Sprout Up**! جربوها بإيدكم، وأشوفكم في الكورس الجاي إن شاء الله. سلام!
