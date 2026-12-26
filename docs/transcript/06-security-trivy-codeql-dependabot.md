# Chapter 6 — Security: Trivy, CodeQL & Dependabot (`01:20 – 01:32`)

**Duration**: ~12 minutes  
**Assets**: `docs/slides.html` (Slide 8) + VS Code (`05-security-trivy.yml`, `codeql.yml`, `dependabot.yml`, `cd.yml`) + GitHub Security tab

---

## [01:20 – 01:25] Container Scanning with Trivy

`[SCREEN: docs/slides.html — Slide 8: 4 Security Habits Every Team Expects]`

زمان كان الأمن (Security) آخر حاجة في المشروع: نخلص كود ونرفع، وبعدين لو جه فريق security يقولنا "عندكم 20 ثغرة." النهاردة المفهوم اسمه **Shift Left Security** — يعني نمسك الثغرات بدري جوه الـ CI/CD pipeline قبل ما توصل للسيرفر أصلاً!

أول طبقة حماية عندنا هي **Trivy** (أداة open-source مشهورة جداً من Aqua Security بتفحص Docker images عن أي ثغرات معروفة CVEs في الـ OS packages بتاعة Alpine أو في `node_modules`).

`[SCREEN: VS Code — open .github-step-by-step/05-security-trivy.yml]`

لاحظ الترتيب الذكي جداً في الخطوات:
1. الأول بنبني الـ image **محلياً جوه الـ runner** (`load: true`, `push: false`) — **لسه مرفعناهاش على GHCR!**
2. بعدين بنشغل **Trivy** عليها:
```yaml
- name: Scan image with Trivy
  # Full commit SHA alternative for supply-chain hardening:
  # uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25
  uses: aquasecurity/trivy-action@v0.36.0
  with:
    image-ref: ${{ steps.vars.outputs.image_name }}:${{ steps.vars.outputs.image_tag }}
    format: table
    exit-code: "1"
    ignore-unfixed: true
    vuln-type: os,library
    severity: CRITICAL,HIGH
```
ركز في كل parameter:
- `exit-code: "1"`: دي اللي بتخلي الـ pipeline **تفشل وتوقف الـ push والـ deploy** لو لقت ثغرة! لو سيبتها `"0"` هيطبع تحذير بس والناس هتطنّشه.
- `severity: CRITICAL,HIGH`: بنوقف على الخطير بس عشان الـ pipeline متوقفش على تحذيرات نظرية تافهة.
- `ignore-unfixed: true`: لو في ثغرة لسه ملهاش patch نازل أصلاً، متشلّش التيم كله في الفاضي — ركز على الثغرات اللي **ليها حل** وتقدر تحدثها فوراً.
3. وبعد ما Trivy ترجع خضراء… ساعتها بس نعمل `docker login` و `push: true` على GHCR!

*(قف ثانية عند التعليق اللي فوق `uses: aquasecurity/trivy-action@v0.36.0`!)*
دي قصة حقيقية مهم أوي كل طالب حاسبات ومعلومات يعرفها:
في **2026** حصلت حادثة **supply-chain attack** شهيرة جداً على `trivy-action` نفسها — مهاجمين قدروا يعدّلوا بعض الـ mutable tags! عشان كده Aqua Security نقلت كل الـ tags لصيغة `v` واضحة، والأهم إن خبراء الأمن دايماً بيقولولك: **لو بتستخدم third-party action حساسة، الـ tag ممكن يتنقل أو يتبدل… إنما الـ commit SHA الكامل (زي `ed142fd0673e97e23eac54620cfb913e5ce36c25`) مستحيل يتغير!**
عشان كده لو شغال في شركة بجد أو fintech أو بنك، بتلاقيهم بيستخدموا commit SHA بدل `@vX`، ومشغلين **Dependabot** عشان يحدّث الـ SHAs دي أوتوماتيك!

---

## [01:25 – 01:29] CodeQL (SAST) & Dependabot

`[SCREEN: VS Code — open .github/workflows/codeql.yml]`

تاني طبقة حماية: **CodeQL** — دي أداة **SAST** (Static Application Security Testing) من GitHub نفسه.
ببساطة: Trivy بتفحص الـ Docker image والـ packages. **CodeQL بتقرأ كود TypeScript و JavaScript بتاعك إنت نفسه** كأنه database، وتدور على أخطاء أمنية زي:
- Command injection
- SQL injection
- Path traversal
- XSS
- Regex DoS

بص قد إيه ملف `codeql.yml` قصير ومفيد:
- بيشتغل على `push` و `pull_request` لـ `main`.
- وكمان **`schedule: cron: "0 4 * * 1"`** — يعني كل يوم اتنين الساعة 6 الصبح بتوقيت القاهرة بيعيد فحص الكود بقواعد الثغرات الجديدة حتى لو مفيش حد عمل push!
- والصلاحيات: `security-events: write` عشان يرفع النتايج جوه تاب **Security → Code scanning** على GitHub!
*(وميزة رهيبة: CodeQL مجانية تماماً على أي **public repository**!)*

`[SCREEN: VS Code — open .github/dependabot.yml]`

تالت طبقة حماية: **Dependabot**.
الـ packages في npm و GitHub Actions و Docker base images بتتحدث كل أسبوع وفيها security fixes. بدل ما تقعد إنت كل جمعة تفتكر تحدثهم:
ملف `.github/dependabot.yml` بيبعتلك **Pull Requests** أوتوماتيك كل أسبوع لـ:
1. **`npm`** (مجمعين الـ devDependencies مع بعض عشان ميعملكش spam!).
2. **`github-actions`** (يحدث `@v7` وغيرها!).
3. **`docker`** (يحدث `node:22-alpine`!).

`[SCREEN: Browser — GitHub repo -> Pull Requests tab (open Dependabot PRs #1, #2, #3)]`

وتخيل الروعة على أرض الواقع — بصوا على الـ Pull Requests المفتوحة فعلاً في الـ repo بتاعنا من Dependabot:
- **PR #2** (`appleboy/ssh-action` `1.2.3` → `1.2.5`): **CI + CodeQL خضر ✅** — patch آمنة ومكسرش حاجة!
- **PR #3** (`dev-dependencies` group — تحديثات major لـ `vitest`/`eslint`): **CI حمراء ❌** — وده بالظبط أكبر إثبات عملي ليه **عمرك ما تعمل auto-merge لتحديثات major من غير ما الـ CI يوافق عليها!**
- **PR #1** (`node:22-alpine` → `26-alpine`): تحديث runtime رئيسي لازم يتجرب الأول قبل ما ندمجه!

---

## [01:29 – 01:32] The 3 Golden GitHub Actions Security Rules

`[CAMERA]` أو `[SCREEN: VS Code — highlight permissions & env in cd.yml]`

قبل ما ننط على السيرفر والـ Deploy، احفظ 3 قواعد security — أي واحد فيهم بيجي في إنترفيو DevOps/Backend:

1. **Least-Privilege `permissions:`**: دايماً حط `permissions: contents: read` فوق خالص في الـ workflow، وافتح `packages: write` أو `security-events: write` **بس** على الـ job الوحيدة اللي محتاجاه.
2. **إياك تحط `${{ ... }}` جاية من المستخدم جوه `run:` مباشرة!**
   تخيل واحد فتح PR على الـ repo بتاعك بعنوان غريب فيه `; rm -rf /` أو أمر بيسرق Secrets. لو إنت كتبت:
   `run: echo "${{ github.event.pull_request.title }}"`
   ده **Script Injection** صريح!
   الحل الصح: مررها الأول عن طريق `env:` وبعدين اقرأها في bash بـ `"${PR_TITLE}"` — زي ما عملنا بالظبط في الـ Discord notify job وفي `reusable-node-ci.yml`!
3. **الـ Secrets عمرها ما تتطبع أو تدخل Git**: لا `.env`، ولا SSH private key، ولا API key! وحطينا كمان حماية في `.gitignore` و `.dockerignore`.

يلا بقى للجزء اللي كلكم مستنيينه: **نرفع الـ app لايف على سيرفر حقيقي (`altare`) على بورت `26436`!**
