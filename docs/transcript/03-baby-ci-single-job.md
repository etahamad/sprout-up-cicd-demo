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
