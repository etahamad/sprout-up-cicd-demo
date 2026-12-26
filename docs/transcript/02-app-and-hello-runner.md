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
