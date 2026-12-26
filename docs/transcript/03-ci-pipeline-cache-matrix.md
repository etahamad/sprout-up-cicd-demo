# Chapter 3 — Real CI Pipeline, Caching & Matrix (`00:30 – 00:50`)

**Duration**: ~20 minutes  
**Assets**: VS Code (`02-ci-lint-typecheck-test.yml` -> `ci.yml`) + GitHub Actions tab + `docs/slides.html` (Slide 6)

---

## [00:30 – 00:37] Step 02 — Your First Real CI Pipeline

`[SCREEN: VS Code — remove/disable hello.yml, create .github/workflows/ci.yml from .github-step-by-step/02-ci-lint-typecheck-test.yml]`

أول حاجة هنمسح `hello.yml` عشان تاب الـ Actions يفضل نضيف، ونعمل ملف جديد اسمه `.github/workflows/ci.yml`.

تعالوا نبدأ بالنسخة البسيطة الأول (`02-ci-lint-typecheck-test.yml`) عشان نفهم الفكرة، وبعدين نحسنها خطوة بخطوة زي ما بيحصل في الواقع.

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read
```

قف هنا ثانية! لاحظ حاجتين:
1. ضفنا **`pull_request: branches: [main]`** جنب `push`. ليه؟ عشان أي حد في الفريق يفتح PR عشان يدخل كود جديد على `main`، الـ CI يشتغل **قبل الـ merge** مش بعد ما المصيبة تحصل!
2. ضفنا **`permissions: contents: read`**. ده مبدأ اسمه **Least Privilege** (أقل صلاحية ممكنة). بدل ما نسيب الـ token الافتراضي بتاع GitHub مفتوح بصلاحيات كتابة مش محتاجينها، بنقوله: "الـ CI ده بيقرأ الكود بس، مش من حقه يعدل أو يرفع أي حاجة."

نكمل قراءة الـ steps جوه job `verify`:
- **`uses: actions/checkout@v7`**: خلي بالك يا شباب من المعلومة دي — الـ runner جهاز نضيف، يعني الكود بتاعك **مش موجود جواه** لحد ما تنادي على `actions/checkout` عشان تعمله clone! ولاحظ إننا بنستخدم أحدث major tag مستقر **`@v7`**.
- **`uses: actions/setup-node@v7`** مع `node-version: "22"`: بتثبت Node 22 بالظبط على الـ runner.
- **`run: npm ci`**: وقف هنا لحظة — ليه كتبنا `npm ci` مش `npm install`؟
  **سؤال إنترفيو مشهور جداً!**
  - `npm install` ممكن تغير إصدارات الـ packages حسب الـ `^` في `package.json` وممكن تعدل `package-lock.json`!
  - `npm ci` (Clean Install) بتمسح `node_modules` وتنزل **بالحرف** اللي مكتوب في `package-lock.json`، ولو لقيت أي فرق بينه وبين `package.json` تفشل فوراً، وكمان أسرع في الـ CI. يعني دايماً في الـ CI/CD: **`npm ci` مش `npm install`!**
- وبعدها بالترتيب: `npm run lint` ← `npm run typecheck` ← `npm test` ← `npm run build`.

يلا نعمل push ونشوف أول تشغيل بياخد قد إيه.

`[COMMAND]`
```powershell
git rm .github/workflows/hello.yml
git add .github/workflows/ci.yml
git commit -m "ci: add basic lint, typecheck, test, and build workflow"
git push origin main
```

`[SCREEN: Browser — GitHub Actions tab]`

`[PAUSE: 10s — watch the job run and point out the total duration and npm ci duration]`

تمام، اشتغلت وبقت خضراء! بس بص كده على شوية مشاكل لو سبنا الملف بالمنظر ده في شركة كبيرة:
1. كل حاجة شغالة **ورا بعض** في job واحدة (sequential) — مع إن الـ lint والـ tests ملهمش علاقة ببعض وممكن يشتغلوا **parallel**!
2. كل مرة `npm ci` بينزل كل الـ packages من الإنترنت من الصفر! لو مشروعك فيه 800MB packages، هتقعد تستنى دقيقتين كل push.
3. إحنا بنختبر على Node 22 بس. طب لو زميلك في الفريق لسه شغال على Node 20 LTS أو الـ production Node 20؟
4. لو فتحت PR وعملت 4 commits ورا بعض في دقيقتين، GitHub هيشغل 4 runs كاملين ويضيعلك وقت و minutes!

---

## [00:37 – 00:44] Upgrading to Parallel Jobs, npm Cache & Concurrency

`[SCREEN: docs/slides.html — Slide 6: Caching, Parallel Jobs & Matrix Strategy]`

تعالوا نحل الأربع مشاكل دول دلوقتي في `.github/workflows/ci.yml` النهائي بتاعنا!

`[SCREEN: VS Code — replace .github/workflows/ci.yml with the full repo version]`

بص على الفرق — أول حاجة زودناها فوق:

```yaml
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

يعني إيه الكلام ده؟
كل PR أو branch ليه `group` باسمه (`github.ref`). لو عملت push جديد وإنت لسه في push قديم شغال على نفس الـ PR، GitHub يعمل **cancel** للقديم أوتوماتيك ويسيب الجديد بس يخلص! وفرنا وقت وفلوس وموارد.

*(وقفة تحذير صغيرة: هنعمل العكس في الـ **CD** بعدين — هناك هنخلي `cancel-in-progress: false` لإننا مش عايزين deploy يتقطع في النص!)*

تاني حاجة: ضفنا **`timeout-minutes: 5`** على كل job. دي حركة احترافية جداً: لو يوم ما حصل bug أو أمر علّق في الـ CI، بدل ما GitHub يسيب الـ runner شغال 6 ساعات (الـ default!) وياكل الـ quota بتاعتك، بعد 5 دقايق يوقفه ويقولك في مشكلة.

تالت حاجة: **Caching**!
بص السطر السحري ده جوه `actions/setup-node@v7`:

```yaml
- uses: actions/setup-node@v7
  with:
    node-version: "22"
    cache: npm
```

سطر واحد بس (`cache: npm`)! ده بيخلي GitHub Actions تحفظ `~/.npm` cache وتربطها بـ hash ملف `package-lock.json`.
أول run بتعمل **cache miss** وتحفظ الـ cache. تاني run (طالما ماغيرتش الـ lockfile) بتعمل **cache hit** وتنزل من سرعة سحابة GitHub الداخلية بدل ما تسحب من registry npm بره.

رابع حاجة: **فصلنا الـ Jobs** عشان تشتغل **Parallel**:
- `lint-and-typecheck`
- `test-matrix`
- `dependency-audit` (`npm audit --omit=dev --audit-level=high` — بيفحص الـ production dependencies لو فيها ثغرات High أو Critical!)
- `build` — بص السطر ده جواها:
  ```yaml
  needs: [lint-and-typecheck, test-matrix]
  ```
  يعني `build` **مش هتشتغل** غير لما الـ lint والـ typecheck والـ tests كلهم ينجحوا! ده بيسموه **DAG** (Directed Acyclic Graph) — بالظبط زي ما درست في مادة Data Structures و Algorithms في الكلية، بس المرة دي بتاخد عليها مرتب!

---

## [00:44 – 00:50] Matrix Builds & Artifacts

`[SCREEN: VS Code — highlight test-matrix job in .github/workflows/ci.yml]`

بص على الـ `test-matrix`:

```yaml
  test-matrix:
    name: Test (Node ${{ matrix.node-version }})
    runs-on: ubuntu-latest
    timeout-minutes: 5
    strategy:
      fail-fast: false
      matrix:
        node-version: ["20", "22"]
```

إيه اللي بيحصل هنا؟
GitHub بيشغّل **اتنين runners في نفس الوقت**: واحد عليه Node **20** والتاني عليه Node **22**، وبيشغل نفس الـ tests على الاتنين!

وخلي بالك من **`fail-fast: false`** — دي مهمة جداً:
- الـ default في GitHub هو `fail-fast: true`، يعني لو Node 20 فشل يقوم موقف Node 22 فوراً.
- لما تخليها `false`، إنت بتشوف **كل** النتايج — فتعرف هل المشكلة في Node 20 بس ولا في النسختين! ده بيوفر عليك لف ودوران كتير.

وبعد ما الـ tests تخلص، بص على خطوة الـ **Artifact**:

```yaml
      - name: Upload coverage report artifact
        if: matrix.node-version == '22'
        uses: actions/upload-artifact@v7
        with:
          name: coverage-report-node-${{ matrix.node-version }}
          path: coverage/
          retention-days: 7
```

الـ **Artifact** عبارة عن ملف أو فولدر (زي `coverage/` أو `dist/`) بتحتفظ بيه GitHub Actions بعد ما الـ runner يتمسح، وتقدر تحمله من صفحة الـ Run لمدة 7 أيام (`retention-days: 7` عشان منضيعش storage). وعملنا `if: matrix.node-version == '22'` عشان نرفع تقرير واحد بس مش اتنين مكررين بنفس الاسم.

يلا نعمل push للـ `ci.yml` الجديد — وكمان نعمل push تاني صغيرة بسرعة بعده عشان نشوف الـ **concurrency** والـ **cache hit** بعنينا!

`[COMMAND]`
```powershell
git add .github/workflows/ci.yml
git commit -m "ci: add caching, concurrency, parallel jobs, matrix, artifacts, and audit"
git push origin main
```

`[SCREEN: Browser — GitHub Actions tab]`

`[PAUSE: 12s — show the visual graph of parallel jobs converging into Build TypeScript]`

شوفوا الرسمة الحلوة اللي GitHub Actions رسمها لوحده!
`Lint & Typecheck` و `Test (Node 20)` و `Test (Node 22)` و `Dependency Audit` شغالين **جنب بعض parallel**، والأسهم طالعة من `Lint` و `Test` رايحة لـ **`Build TypeScript`**.

ولو فتحنا الـ Summary بتاعت الـ run، ننزل تحت نلاقي **Artifacts**:
- `coverage-report-node-22`
- `dist-bundle`

ولو فتحنا لوج خطوة `Setup Node.js` في المرة التانية هتلاقيها كاتبة `Cache restored from key...`!

كده بقى عندنا CI pipeline محترمة جداً. بس في سؤال خطير جداً دلوقتي:
**ماذا لو مبرمج في التيم عمل PR وفيها test مكسور… ورغم إن الـ check أحمر، داس على زرار Merge؟**

تعالوا نقفل الثغرة دي فوراً في Chapter 4!
