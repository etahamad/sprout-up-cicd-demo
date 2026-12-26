# Chapter 7 — Security: Trivy, the 3-Stage Fix, CodeQL & Dependabot (`01:22 – 01:36`)

**Duration**: ~14 minutes  
**Goal**: Add security **without intimidation** — watch Trivy catch 39 real CVEs, see why the **3-stage `Dockerfile`** solves them cleanly, check CodeQL & real Dependabot PRs, and memorize 3 easy rules!  
**Assets**: `docs/slides.html` (Slide 11) + VS Code (`05-security-trivy.yml`, `Dockerfile`, `codeql.yml`, `dependabot.yml`) + GitHub PRs (#1, #2, #3) & Security tab

---

## [01:22 – 01:28] Trivy Caught 39 CVEs — The "Aha!" Moment for 3-Stage Docker

`[SCREEN: docs/slides.html — Slide 11: 4 Security Habits Every Team Expects]`

`[SCREEN: VS Code — open .github-step-by-step/05-security-trivy.yml]`

أول أداة أمان عندنا هي **Trivy** — بتفحص الـ Docker image **قبل** ما نرفعها على GHCR (`load: true, push: false`).
- `exit-code: "1"`: بتوقف الـ pipeline لو لقت ثغرة!
- `severity: CRITICAL,HIGH`: بنركز على الخطير بس.
- `ignore-unfixed: true`: بنركز على الثغرات اللي ليها حل فعلاً.

**ودلوقتي القصة الحقيقية اللي حصلت معانا في تجهيز الكورس:**
أول مرة شغلنا Trivy على صورة 2-stage عادية، الـ pipeline **فشلت** وطلعت **39 ثغرة Critical/High**!
بس لما فتحنا التقرير اتفاجئنا:
- **الكود والـ `node_modules` بتوعنا: 0 ثغرات!**
- **36 ثغرة** كانوا جوه `npm` اللي جاية متثبتة مع `node:22-alpine`!
- و **3 ثغرات** كانوا في packages قديمة جوه **Alpine 3.25.1** نفسها!

`[SCREEN: VS Code — open the real Dockerfile]`

بص الحل البسيط والذكي اللي خلانا **منضعفش Trivy**:
1. فصلنا `npm ci --omit=dev` في stage صغيرة اسمها **`deps`**.
2. في الـ **`runner`** (Stage 3):
   - عملنا **`apk upgrade --no-cache`** → صلّحت الـ 3 ثغرات بتاعة Alpine!
   - وشيلنا `npm` / `npx` / `corepack` / `yarn` خالص (`rm -rf ...`) لإن السيرفر بيشغل `node dist/server.js` ومش محتاج package manager جواه أصلاً!
3. وبعد التعديل ده؟ **Trivy عدت 100% خضراء!** *(وبس كده — دلوقتي الـ 3-stage Dockerfile بقت منطقية جداً وسهلة!)*

---

## [01:28 – 01:33] CodeQL (2 Min) & Live Dependabot PRs

`[SCREEN: VS Code — open .github/workflows/codeql.yml]`

تاني أداة: **CodeQL**.
Trivy بتفحص الـ Docker image. **CodeQL بتقرأ كود TypeScript بتاعك إنت** وتدور على أخطاء أمنية (زي command injection أو path traversal). ملف صغير خالص وبيشتغل أسبوعياً كمان (`cron: "0 4 * * 1"`), ومجاني للـ public repos!

`[SCREEN: VS Code — open .github/dependabot.yml]`

تالت أداة: **Dependabot**.
بتفتحلك Pull Requests أوتوماتيك كل أسبوع لتحديث `npm` و `github-actions` و `docker`.

`[SCREEN: Browser — GitHub repo -> Pull Requests tab (#1, #2, #3)]`

بص على الإثبات الحي في الـ repo بتاعنا دلوقتي:
- **PR #2** (`appleboy/ssh-action` `1.2.3` → `1.2.5`): **CI + CodeQL خضر ✅** — patch آمنة!
- **PR #3** (تحديثات major لـ `vitest`/`eslint`): **CI حمراء ❌** — وده بالظبط ليه **عمرك ما تعمل auto-merge من غير ما الـ CI توافق!**
- **PR #1** (`node:22-alpine` → `26-alpine`): تحديث runtime كبير لازم يتجرب الأول.

---

## [01:33 – 01:36] 3 Simple Rules (+ 1 Senior Bonus Tip)

`[CAMERA]`

احفظ بس **3 قواعد بسيطة**:
1. **`permissions: contents: read`** فوق كل workflow — وافتح `packages: write` بس على الـ job اللي محتاجاه.
2. **إياك تحط بيانات جاية من المستخدم (`${{ github.event.pull_request.title }}`) جوه `run:` مباشرة!** مررها عن طريق `env:` الأول عشان تمنع الـ script injection.
3. **الـ Secrets عمرها ما تدخل Git** (لا `.env` ولا مفاتيح SSH).

*(Bonus نصيحة للناس اللي عايزة مستوى Senior: في 2026 حصلت حادثة supply-chain على tags بتاعة `trivy-action` نفسها — عشان كده الفرق الكبيرة في البنوك بتثبت الـ actions بـ **commit SHA كامل** بدل `@vX`!)*

يلا بقى للجزء الممتع أوي: **نرفع الـ app لايف على السيرفر (`altare`) ونشوفها في المتصفح!**
