# Sprout Up — CI/CD with GitHub Actions (Full 2-Hour Smooth Staircase Script)

# Chapter 1 — Mental Model & Basics Primers (`00:00 – 00:16`)

**Duration**: ~16 minutes  
**Goal**: Understand *why* CI/CD exists, the difference between CI / Delivery / Deployment, and the 3 tiny prerequisites (Git/PR, YAML, Env/SSH) — with **zero scary jargon** yet!  
**Assets**: Camera + `docs/slides.html` (Slides 1 → 8)

---

## [00:00 – 00:03] Hook & Welcome

`[CAMERA]`

أهلاً بيكم يا شباب في كورس جديد على **Sprout Up**!

لو إنت طالب حاسبات ومعلومات، أو لسه متخرج، أو بدأت أول شغلانة ليك… أكيد شوفت في إعلانات الشغل جملة: **"مطلوب أساسيات CI/CD."**

وساعات الواحد وهو لسه بيبدأ، بيسمع المصطلح ده فيحس إنه محتاج يحفظ مية أداة ويبقى DevOps Engineer عنده عشر سنين خبرة. الحقيقة؟ **الموضوع أبسط بكتير مما تتخيل!**

في الساعتين الجايين دول هنمشي **درجة درجة** — كل خطوة بتحل مشكلة واحدة بس، ومش هننط مرة واحدة للحاجات الصعبة:
- هنبدأ بملف صغير خالص من 17 سطر نكتبه **بإيدينا من الصفر**.
- بعدين نحوله لـ **CI بسيطة** في job واحدة (وبس!).
- نجرب نكسر test بالقصد ونشوف إزاي الـ CI بتوقفنا قبل ما نبوظ `main`.
- بعدين نطورها **واحدة واحدة**: caching، parallel، matrix، Docker، security، وفي الآخر نرفع **لايف** على سيرفر حقيقي قدام عنينا على بورت `28816` (`staging`) و `26436` (`production`)، ونعمل **rollback** يرجع النسخة القديمة في ثواني!

يلا نبدأ من الصفر خالص.

---

## [00:03 – 00:07] Why CI/CD & Interview Classic (CI vs Delivery vs Deployment)

`[SCREEN: docs/slides.html — Slides 1 & 2]`

تخيل معايا سيناريو بيحصل كتير في مشاريع التخرج: إنت وصاحبك شغالين على نفس المشروع. رفعت تعديل جديد بإيدك على السيرفر… وفجأة السايت وقع! أول جملة بتتقال: **"والله شغال على جهازي!"**

الـ **CI/CD** اتعمل عشان يمنع الكلام ده: بدل ما نعتمد على ذاكرتنا وإيدينا، بنخلي سيرفر أوتوماتيك يفحص الكود قبل ما يدخل `main`، ويجهزه ويرفعه بطريقة منظمة ومتكررة.

`[SCREEN: docs/slides.html — Slide 3: CI vs Delivery vs Deployment]`

ركز في الـ slide دي عشان **أشهر سؤال إنترفيو لـ fresh grad**:

1. **CI — Continuous Integration**:
   كل ما ترفع كود أو تفتح Pull Request، سكريبت أوتوماتيك يشغل: **lint** + **tests** + **build**. الهدف: تكتشف الغلطة بعد دقيقتين مش بعد أسبوعين!

2. **Continuous Delivery**:
   بعد ما الـ CI ينجح، النسخة بتتجهز وتنزل أوتوماتيك على **Staging** (نسخة للتجربة)، بس عشان تروح للـ **Production** وللعملاء… **في بني آدم بيدوس Approve**.

3. **Continuous Deployment**:
   زي Delivery بالظبط، بس **من غير زرار Approve** — لو كل الفحوصات خضراء، الكود بيطلع للعملاء أوتوماتيك فوراً!

إحنا النهاردة هنبني **Continuous Delivery** بزرار Approve حقيقي، لإن ده الأأمن والأكثر انتشاراً في الشركات.

---

## [00:07 – 00:10] GitHub Actions in 4 Simple Words

`[SCREEN: docs/slides.html — Slide 4: GitHub Actions Anatomy]`

متشغلش بالك بأي مصطلحات تقيلة دلوقتي — في المرحلة دي إنت مش محتاج غير **4 كلمات** بس:

1. **Event (`on:`)**: الحدث اللي بيصحي الأوتوميشن (زي `push` أو `pull_request`).
2. **Workflow**: ملف **YAML** جوه `.github/workflows/`.
3. **Job & Runner**: مهمة بتشتغل على جهاز Linux نضيف تماماً في السحابة (`ubuntu-latest`)، وبعد ما تخلص الجهاز بيتمسح!
4. **Steps**: الخطوات بالترتيب جوه الـ job — يا إما أمر shell (`run:`) يا إما خطوة جاهزة (`uses:`).

*(هنأجل أي حاجة تانية زي `cache` و `matrix` و `secrets` لحد اللحظة اللي هنحتاجها فيها فعلاً!)*

---

## [00:10 – 00:16] 3 Quick Primers From Scratch (Git, YAML, Env & SSH)

`[SCREEN: docs/slides.html — Slide 5: Git & Pull Request Flow]`

**1) Git & PR Flow (دقيقتين):**
في الشركات محدش بيرفع على `main` مباشرة:
- بتعمل **branch** جديد (`git checkout -b feat/my-fix`).
- تعدل → `commit` → `push` على GitHub.
- تفتح **Pull Request (PR)**.
- الـ **CI** يشتغل ويفحص الكود.
- أول ما يبقى أخضر، بندوس **Squash and merge** فيدخل `main`.
- وللإصدارات الرسمية بنحط **`git tag v1.0.0`**.

`[SCREEN: docs/slides.html — Slide 6: YAML Basics]`

**2) YAML Basics (دقيقتين):**
ملفات GitHub Actions مش كود برمجة — دي إعدادات بسيطة بـ **4 قواعد**:
- **Key / Value**: مسافة بعد النقطتين (`name: CI`).
- **Indentation**: دايماً **مسافتين (2 spaces)** — **ممنوع Tabs!**
- **Lists**: أي قائمة بتبدأ بـ `- `.
- **Multiline**: علامة `|` لما تحب تكتب أكتر من سطر أوامر.
- *(تريك صغيرة: حط أرقام الإصدارات بين quotes زي `"22"` أو `"3.10"` عشان متتقرأش غلط!)*

`[SCREEN: docs/slides.html — Slide 7: Environment Variables & SSH Keys]`

**3) Environment Variables و SSH (دقيقتين):**
- **Environment Variables** (زي `PORT` و `APP_ENV`): بتخلي **نفس الكود** يشتغل محلياً وعلى staging وعلى production من غير ما تعدله. وملف `.env` عمره ما يدخل Git!
- **SSH Keys** — افتكرها بـ **القفل والمفتاح**:
  - **Public Key (`.pub`)** = **القفل** اللي بنحطه على السيرفر.
  - **Private Key** = **المفتاح** اللي بنحطه متشفر في GitHub Secrets وممنوع يبان لأي حد!

`[SCREEN: docs/slides.html — Slide 8: Master Architecture]`

دي الخريطة الكاملة اللي هنوصلها في آخر الساعتين — **بس إحنا هنبنيها حتة حتة من أسهل خطوة خالص!** يلا نفتح VS Code.


---

# Chapter 2 — Demo App Tour & Hello Runner (`00:16 – 00:30`)

**Duration**: ~14 minutes  
**Goal**: Run the demo app locally, then write your very first 17-line GitHub Actions workflow **from a blank file** and watch it turn green live!  
**Assets**: VS Code + Terminal + Browser (`localhost:3000`) + GitHub Actions tab

---

## [00:16 – 00:22] Quick Tour of Our Demo App

`[SCREEN: VS Code — package.json & src/app.ts]`

قبل ما نكتب أي automation، لازم نفهم الـ app بتاعنا في 5 دقايق.
عندنا مشروع صغير ولذيذ اسمه **`sprout-up-cicd-demo`** مبني بـ **Node.js + TypeScript + Express**.

بص على الـ `scripts` في `package.json` — دي الأوامر اللي الـ CI هينادي عليها بالحرف:
- `dev`: بتشغل السيرفر على جهازك بـ `tsx watch`.
- `lint`: بتشغل **ESLint** تصطاد الأخطاء البسيطة.
- `typecheck`: `tsc --noEmit` بتتأكد إن مفيش أخطاء Types.
- `test`: بتشغل **Vitest** مرة واحدة (`vitest run` — خلي بالك: في الـ CI مش بنشغل watch mode عشان ميعلقش السيرفر!).
- `build`: بتطلع الكود النهائي جوه فولدر `dist/`.

وجوه `src/app.ts` عندنا:
- `GET /`: صفحة Sprout Up بسيطة بتعرض حالة السيرفر والنسخة والكورسات.
- `GET /health`: بترجع `{ status: 'ok', version, commit, environment }` — دي أهم endpoint عشان نتأكد بيها إن السيرفر صاحي بعد أي deploy.
- `GET /api/courses` و `POST /api/courses`: API صغيرة معاها unit tests في `tests/validation.test.ts` و integration tests في `tests/app.test.ts`.

يلا نجربهم محلياً الأول:

`[COMMAND]`
```bash
npm ci
npm run check
npm run dev
```

`[SCREEN: Browser — http://localhost:3000]`

جميل أوي — السيرفر شغال وبيقول `LOCAL` و `1.0.0-dev` و `✓ Healthy & Ready`. نوقفه بـ `Ctrl+C`.

---

## [00:22 – 00:30] Your First Workflow — Written Live From a Blank File!

`[CAMERA]`

دلوقتي بقى إحنا على أسهل درجة في السلم: **هنكتب workflow صغيرة خالص من الصفر مفيهاش غير أمر `echo`!** الهدف إنك تشوف بعينك إن GitHub Actions مفيهاش أي سحر.

`[SCREEN: VS Code Terminal]`

عشان `main` محمية (هنشوف إزاي في Chapter 4)، هنفتح branch تجريبية صغيرة:

`[COMMAND]`
```bash
git checkout -b demo/01-hello-workflow
```

`[SCREEN: VS Code — create a brand-new empty file .github/workflows/hello.yml]`

نكتب السطور دي بالراحة (مسافتين indentation، مفيش Tabs!):

```yaml
name: Hello Sprout Up

on:
  push:
    branches: [main, "demo/**"]
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  greet:
    name: Say Hello
    runs-on: ubuntu-latest
    steps:
      - name: Print greeting and runner info
        run: |
          echo "Ahlan ya handasa from Sprout Up CI!"
          echo "OS: $(uname -s -m)"
          echo "Branch: ${GITHUB_REF_NAME}"
          echo "Commit: ${GITHUB_SHA}"
```

نقرأها سوا في 30 ثانية:
- `name`: اسم الـ workflow في تاب Actions.
- `on: push: branches: [main, "demo/**"]`: يشتغل أول ما نعمل push على `main` أو أي branch بتبدأ بـ `demo/`!
- `workflow_dispatch`: بيظهرلك زرار تشغلها بيه يدوي.
- `jobs: greet: runs-on: ubuntu-latest`: GitHub بيقوملك جهاز Linux فاضي، يشغل `steps`، وبعدين يمسحه!
- `GITHUB_REF_NAME` و `GITHUB_SHA`: متغيرات GitHub جاهزة ليك أوتوماتيك.

يلا نرفعها ونتفرج:

`[COMMAND]`
```bash
git add .github/workflows/hello.yml
git commit -m "demo: add first hello workflow from scratch"
git push -u origin demo/01-hello-workflow
```

`[SCREEN: Browser — GitHub Actions tab -> Hello Sprout Up -> Say Hello]`

`[PAUSE: 8s — open the green step log]`

بص قدامك:
- `Ahlan ya handasa from Sprout Up CI!`
- `OS: Linux x86_64`
- `Branch: demo/01-hello-workflow`
- والـ `Commit` بتاعك بالظبط!

**دي كل فكرة GitHub Actions حرفياً!** ملف YAML بيشغّل أوامر على جهاز Linux نضيف في السحابة.

نرجع على `main`:
`[COMMAND]`
```bash
git checkout main
```

*(ونفس الملف محفوظ لكم في `.github-step-by-step/01-hello-workflow.yml`.)*

في Chapter 3، هناخد **خطوة واحدة صغيرة بس** فوق ده: بدل ما نطبع `echo`، هنخلي الـ runner ينزل الكود بتاعنا ويشغل `lint` و `test` و `build`!


---

# Chapter 3 — Baby CI: Just One Simple Job (`00:30 – 00:42`)

**Duration**: ~12 minutes  
**Goal**: Add only **4 new lines** of concept (`uses: actions/checkout`, `uses: actions/setup-node`, `npm ci`, `permissions: contents: read`) in **one single linear job** — no matrix, no caching, no parallel DAG yet!  
**Assets**: VS Code (`.github-step-by-step/02-ci-lint-typecheck-test.yml`)

---

## [00:30 – 00:34] Remember: The Runner Starts Completely Empty!

`[CAMERA]`

سؤال منطقي جداً: إحنا في `hello.yml` طبعنا `echo` بس. لو عايزين دلوقتي نشغل `npm test` على الـ runner… **هل الكود بتاعنا أصلاً موجود على الجهاز ده؟**

**لأ!** الجهاز اللي GitHub بيدهولك فاضي تماماً — ولا فيه كودك، ولا حتى متثبت عليه النسخة اللي إنت عايزها من Node.js!

فعشان نخليه يفحص مشروعنا، هنحتاج بس **حاجتين جاهزين** بنناديهم بكلمة **`uses:`** (بدل ما نكتب أوامر تثبيت بإيدينا):
1. **`actions/checkout@v7`**: بتعمل `git clone` لكودك جوه الـ runner.
2. **`actions/setup-node@v7`**: بتثبت Node.js 22 على الـ runner.

---

## [00:34 – 00:42] Reading `02-ci-lint-typecheck-test.yml` Line by Line

`[SCREEN: VS Code — open .github-step-by-step/02-ci-lint-typecheck-test.yml]`

بص قد إيه الملف لسه صغير، نضيف، وبيتقرأ في 20 ثانية:

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  verify:
    name: Verify App
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Setup Node.js 22
        uses: actions/setup-node@v7
        with:
          node-version: "22"

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Typecheck
        run: npm run typecheck

      - name: Test
        run: npm test

      - name: Build
        run: npm run build
```

وقف عند **3 نقط فقط** في الملف ده — ومفيش غيرهم دلوقتي:

1. **ضفنا `pull_request: branches: [main]`**: عشان أي حد يفتح PR، الفحص يشتغل **قبل** ما الكود يدخل `main`!
2. **ضفنا `permissions: contents: read`**: بنقول لـ GitHub "الـ CI ده بيقرأ الكود بس، مش محتاج صلاحية يكتب أو يعدل أي حاجة."
3. **استخدمنا `npm ci` مش `npm install`** — *(أشهر سؤال إنترفيو!)*:
   - `npm install` ممكن تحدث إصدارات وتغير `package-lock.json`.
   - `npm ci` (Clean Install) بتمسح `node_modules` وتنزل **بالحرف** اللي مكتوب في `package-lock.json`، وأسرع وأضمن في الـ CI.

`[CAMERA]`

قف لحظة واحتفل بالملف ده!
**الـ 35 سطر دول لوحدهم يغطوا حوالي 70% من احتياجات أي مشروع Junior أو Startup!**
لو وقفت هنا وربطته بـ `main`، مشروعك بقى محمي أكتر من نص مشاريع التخرج اللي في السوق.

بس قبل ما نصعّبه أو نحسنه بأي حاجة تانية… تعالوا الأول **نجربه بإيدينا ونكسر test بالقصد** عشان تشوف وهو بينقذك لايف!


---

# Chapter 4 — Branch Protection & Breaking a Test on Purpose (`00:42 – 00:54`)

**Duration**: ~12 minutes  
**Goal**: Turn on `Protect main` and watch a real red PR block the **Merge** button, read the Vitest error log, fix it, and merge cleanly — *while CI is still easy to read!*  
**Assets**: GitHub Settings (Rulesets) + VS Code (`tests/validation.test.ts`) + Pull Requests tab

---

## [00:42 – 00:46] Locking `main` With Branch Protection

`[SCREEN: Browser — GitHub Settings -> Rules -> Rulesets -> Protect main]`

الـ CI من غير **Branch Protection** زي إشارة مرور من غير مخالفة! لو المبرمج شاف علامة `✗` حمراء وبرضه قدر يدوس **Merge** على `main`، يبقى معملناش حماية.

إحنا فعّلنا Ruleset اسمها **`Protect main`** (`Active`) على الـ default branch (`main`):
- **Require a pull request before merging** *(خلينا Required approvals على `0` عشان التسجيل الفردي؛ في الشركات بتكون `1` أو `2`!)*
- **Require status checks to pass** → اخترنا الـ checks بتاعت `ci.yml` وفعّلنا **Require branches to be up to date before merging**.
- **Block force pushes** + **Restrict deletions**.

*(ملاحظة مهمة: لازم الـ workflow تشتغل مرة واحدة الأول عشان أسماء الـ checks تظهرلك في البحث!)*

---

## [00:46 – 00:51] Live Demo — Breaking One Test on Purpose!

`[SCREEN: VS Code Terminal & tests/validation.test.ts]`

دلوقتي أمتع لحظة في الجزء الأول: **هنبوظ test بإيدينا** عشان نشوف الـ CI بتمسكنا إزاي!

`[COMMAND]`
```bash
git checkout -b feat/broken-test
```

نفتح `tests/validation.test.ts`، وفي أول test بتاع `slugifyTitle` نغيّر النتيجة المتوقعة لـ **`'ci-cd-WRONG'`**.

`[COMMAND]`
```bash
git add tests/validation.test.ts
git commit -m "test: intentionally break slugify assertion for CI demo"
git push -u origin feat/broken-test
```

`[SCREEN: Browser — GitHub -> Pull Requests -> Create pull request]`

نفتح PR رايحة على `main` *(خد بالك من الـ checklist اللي ظهرت لوحدها — جاية من `.github/pull_request_template.md`!)* وندوس **Create pull request**.

`[PAUSE: 10s — wait for red X to appear and Merge button to lock]`

**بص قدامك!**
- علامة `✗` حمراء!
- وزرار **Merge pull request** **مقفول تماماً!**

*(إزاي تقرأ الـ error log زي مهندس شاطر؟ متعملش scroll عشوائي!)*
اضغط **Details** جنب الفشل ← افتح أول خطوة حمراء ← **Vitest** بيقولك بالحرف:
- `Expected: "ci-cd-WRONG"`
- `Received: "ci-cd-with-github-actions"`
- في `tests/validation.test.ts:6`.

---

## [00:51 – 00:54] Fixing & Merging Safely

`[SCREEN: VS Code — restore tests/validation.test.ts]`

نرجع السطر 6 لـ `'ci-cd-with-github-actions'` ونعمل push على **نفس الـ branch** (مش بنقفل الـ PR!):

`[COMMAND]`
```bash
git add tests/validation.test.ts
git commit -m "fix: restore expected slugifyTitle assertion"
git push
```

`[PAUSE: 10s — watch checks turn green and Merge unlock]`

كل حاجة قلبت **أخضر** وزرار **Squash and merge** فتح! ندمج ← نمسح الـ branch ← نرجع على `main`:

`[COMMAND]`
```bash
git checkout main
git pull
```

**دلوقتي إنت شوفت الـ CI الحقيقية بتحميك بإيدك!**
في Chapter 5 بقى، هنسأل سؤال طبيعي جداً: *"إيه اللي هيضايقنا لما 10 مبرمجين يشتغلوا على الـ CI البسيطة دي كل يوم؟"* — ونصلح كل مشكلة **بميزة واحدة صغيرة في المرة!**


---

# Chapter 5 — Upgrade CI: One Pain → One Fix (`00:54 – 01:08`)

**Duration**: ~14 minutes  
**Goal**: Turn the simple 1-job CI (`02`) into our production CI (`ci.yml`) by solving **5 real pains one at a time** — zero overwhelm!  
**Assets**: `docs/slides.html` (Slide 9) + VS Code (`03-ci-caching-and-matrix.yml` → `.github/workflows/ci.yml`) + GitHub Actions tab

---

## [00:54 – 01:06] Solving 5 Real Pains, One Line at a Time

`[SCREEN: docs/slides.html — Slide 9: Caching, Parallel Jobs & Matrix Strategy]`

`[SCREEN: VS Code — compare 02-ci-lint-typecheck-test.yml side by side with .github/workflows/ci.yml]`

تخيل دلوقتي إن مشروعك كبر وبقى شغال عليه 10 مبرمجين. النسخة البسيطة (`02`) لسه شغالة تمام — **بس هتظهرلك 5 مضايقات.** تعالوا نحل واحدة واحدة!

### Pain #1: "كل مرة `npm ci` بينزل كل الـ packages من الإنترنت!"
**Fix (سطر واحد!):** **`cache: npm`** جوه `actions/setup-node@v7`:
```yaml
- uses: actions/setup-node@v7
  with:
    node-version: "22"
    cache: npm
```
GitHub بيحفظ `~/.npm` مربوطة بـ `package-lock.json`. أول run تبقى **cache miss**، وأي run بعدها تبقى **cache hit** وتخلص أسرع بكتير!

### Pain #2: "ليه نستنى `lint` يخلص عشان `test` يبدأ؟!"
**Fix:** نقسم الـ job الواحدة لـ **jobs مستقلة** (`lint-and-typecheck`, `test-matrix`) فتشتغل **parallel في نفس الوقت**!
ونخلي `build` تستناهم بكلمة **`needs:`**:
```yaml
  build:
    needs: [lint-and-typecheck, test-matrix]
```
كده `build` متشتغلش وتضيع وقت لو `lint` أو `test` فشل أصلاً!

### Pain #3: "زميلي شغال Node 20 والسيرفر Node 22!"
**Fix:** **`matrix:`**:
```yaml
    strategy:
      fail-fast: false
      matrix:
        node-version: ["20", "22"]
```
GitHub يشغّل نسختين في نفس الوقت — واحدة Node 20 وواحدة Node 22! وخلي **`fail-fast: false`** عشان لو واحدة فشلت، التانية تكمل وتشوف النتيجتين بدل ما تخبي عليك!

### Pain #4: "عملت 3 pushes ورا بعض وضيّعت دقايق في runs قديمة!"
**Fix:** **`concurrency:`**:
```yaml
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```
أي push جديدة على نفس الـ PR تلغي الـ run القديمة وتسيب الأخيرة بس! *(وخلي بالك: لما نروح للـ **Deploy** في Chapter 8، هنعكسها ونخليها `false` عشان ممنوع نقطع deploy في النص!)*

### Pain #5: "عايز أنزل تقرير الـ coverage أو فولدر `dist/` بعد ما الـ runner يتمسح!"
**Fix:** **`actions/upload-artifact@v7`** مع `retention-days: 7`:
```yaml
- uses: actions/upload-artifact@v7
  if: matrix.node-version == '22'
  with:
    name: coverage-report-node-22
    path: coverage/
    retention-days: 7
```

*(وسطرين bonus في 30 ثانية: **`timeout-minutes: 5`** عشان job معلّقة متاكلش الرصيد 6 ساعات، و job اسمها **`dependency-audit`** بتشغل `npm audit --omit=dev --audit-level=high`!)*

---

## [01:06 – 01:08] Seeing the Real CI Graph Live!

`[SCREEN: Browser — GitHub Actions tab -> latest green CI run]`

شوفوا الجمال بعد ما فهمنا كل حتة لوحدها — **مبقتش مرعبة خالص، صح؟**
- `Lint & Typecheck` + `Test (Node 20)` + `Test (Node 22)` + `Dependency Audit` شغالين parallel جنب بعض!
- والأسهم متجمعة رايحة لـ **`Build TypeScript`**!
- وتحت في الصفحة **Artifacts** جاهزة للتحميل (`coverage-report-node-22` و `dist-bundle`).
- وكله خلص في حوالي **45 ثانية**!

دلوقتي الـ **CI** بقت 10/10. يلا نبدأ نص التاني من الكورس: **إزاي نجهز الـ app عشان يشتغل في أي مكان بـ Docker!**


---

# Chapter 6 — Basic Docker & GHCR (`01:08 – 01:22`)

**Duration**: ~14 minutes  
**Goal**: Explain Docker packaging simply (**2-stage idea first**, `.dockerignore`, `USER node`), immutable `sha-` tags vs `:latest`, and push to **GHCR** (`04-docker-build-ghcr.yml`) — saving the 3-stage Trivy hardening twist for Chapter 7 so it feels totally natural!  
**Assets**: `docs/slides.html` (Slide 10) + VS Code (`.dockerignore`, `.github-step-by-step/04-docker-build-ghcr.yml`) + GitHub Packages tab

---

## [01:08 – 01:12] Why Docker? ("Build Once, Deploy Anywhere")

`[CAMERA]`

الـ CI دلوقتي تمام. طب ليه مانبعتش الكود نفسه على السيرفر ونقول `npm install && npm run build && npm start` وخلاص؟
تخيل:
- ممكن جهازك Node 22 والسيرفر Node 18.
- ممكن الإنترنت يقطع أو package تتحدث وقت الـ deploy.
- والرجوع للنسخة القديمة هيبقى بطيء وخطير.

الفكرة البسيطة في **Docker**: بنحط الكود + Node + الـ dependencies جوه "صندوق" واحد مختوم اسمه **Docker image**، بيتبني **مرة واحدة**، ويشتغل في أي مكان بنفس الشكل!

---

## [01:12 – 01:17] The Simple 2-Stage Dockerfile Concept

`[SCREEN: docs/slides.html — Slide 10: Multi-Stage Docker + Immutable Tags]`

فكرة الـ **multi-stage Dockerfile** أسهل مما تتخيل — اعتبرها **مرحلتين**:
1. **Stage 1 (`builder`)**: فيها كل أدوات البناء (`typescript`, `vitest`, `eslint`). بتعمل `npm ci` وبعدين `npm run build` وتطلع فولدر `dist/`.
2. **Stage 2 (`runner`)**: تاخد **بس** `dist/` و `public/` والـ production dependencies (`npm ci --omit=dev`).

*(ملحوظة صغيرة بتفرق: بنعمل `COPY package.json package-lock.json` و `RUN npm ci` **قبل** `COPY src` عشان Docker يستخدم الـ cache لو مغيرناش الـ packages!)*

ومعاه **3 أساسيات بسيطة**:
- **`.dockerignore`**: تمنع `.git` و `node_modules` و `.env` والمفاتيح إنهم يدخلوا الـ image أصلاً!
- **`USER node`**: متشغلش الـ container بـ `root` — استخدم الـ `node` user العادي.
- **`HEALTHCHECK`**: Docker بيسأل `/health` كل 15 ثانية إن الـ app صاحي.

*(وفي Chapter 7 كمان 5 دقايق، هنشوف مفاجأة حصلت مع Trivy خلتنا نعمل stage تالتة — هتتفاجئ من قد إيه هي بسيطة ومنطقية!)*

---

## [01:17 – 01:22] Pushing Immutable Images to GHCR (`04-docker-build-ghcr.yml`)

`[SCREEN: VS Code — open .github-step-by-step/04-docker-build-ghcr.yml]`

بنرفع الصورة فين؟ على **GHCR (GitHub Container Registry)** — جوه GitHub نفسه ومجاني للـ public repos ومش محتاج أكونت خارجي (بيستخدم `GITHUB_TOKEN` الجاهز!).

بص على **3 سطور مهمة بس**:
1. **`permissions: packages: write`**: عشان الـ job دي بس تقدر ترفع الصورة.
2. **حول اسم الـ repo لـ lowercase (`tr '[:upper:]' '[:lower:]'`)**: عشان Docker بيرفض الحروف الكبيرة في أسماء الصور!
3. **Immutable tag (`sha-abc1234`) مش `:latest` بس!**
   - `:latest` بتتنقل كل ما ترفع نسخة جديدة — لو احتجت ترجع للقديمة مش هتلاقيها!
   - `sha-abc1234` ثابتة للأبد: دايماً بتشاور على نفس الكود بالظبط!

`[SCREEN: Browser — GitHub repo -> Packages tab]`

بصوا على تاب **Packages** — الصورة مرفوعة فعلاً بـ `sha-` tag و `staging-latest`!

دلوقتي سؤال بسيط جداً: **قبل ما نرفع الصورة دي لأي سيرفر… إزاي نطمن إنها مفيهاش ثغرات أمنية؟** يلا على Chapter 7!


---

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


---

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


---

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


---


