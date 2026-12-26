# Chapter 2 — Demo App Tour & First Workflow From Scratch (`00:20 – 00:36`)

**Duration**: ~16 minutes  
**Assets**: VS Code + Terminal + Browser (`localhost:3000`) + GitHub Actions tab

---

## [00:14 – 00:21] Touring the Sprout Up Demo App

`[SCREEN: VS Code — Explorer sidebar open on cicd_course]`

بصوا يا شباب، قبل ما نكتب أي YAML، قاعدة ذهبية في هندسة البرمجيات: **لازم تفهم الـ app اللي إنت بتعمله CI/CD الأول.** ماينفعش تأتمت حاجة إنت مش عارف بتشتغل وبتتعمل build و test إزاي.

إحنا بنينا app خفيف ولذيذ اسمه **`sprout-up-cicd-demo`**. فكرته إنه Mini Course Catalog لـ **Sprout Up** — يعني API بـ **Express + TypeScript** معاها صفحة dashboard بسيطة عشان لما نرفع على السيرفر ونفتح بورت `26436` نشوف النتيجة بعنينا مش مجرد شاشة سوداء.

خلينا نبص على `package.json` الأول.

`[SCREEN: VS Code — package.json]`

شوفوا الـ `scripts` دي عشان دي اللي الـ CI بتاعنا هينادي عليها بالحرف:
- `dev`: بتشغل السيرفر في وضع التطوير بـ `tsx watch src/server.ts`.
- `build`: بتعمل compile للـ TypeScript وتطلع الناتج في فولدر `dist/` باستخدام `tsconfig.build.json`.
- `start`: بتشغل النسخة النهائية بـ `node dist/server.js`.
- `typecheck`: `tsc --noEmit` — بتفحص الـ types من غير ما تطلع ملفات.
- `lint`: بتشغل **ESLint** على `src` و `tests`.
- `test`: بتشغل **Vitest** مرة واحدة (`vitest run`). خلي بالك: في الـ CI لازم تستخدم `vitest run` مش `vitest` العادي، عشان العادي بيقعد في watch mode ويعلق الـ runner للأبد!
- `test:coverage`: بتطلع تقرير الـ coverage.

`[SCREEN: VS Code — src/config.ts & src/app.ts & src/server.ts]`

نبص سريعاً على هيكل الكود جوه `src/`:
- `src/config.ts`: بتقرا الـ environment variables زي `PORT` و `APP_ENV` و `APP_VERSION` و `GIT_SHA`. ليه ده مهم؟ عشان كل ما نرفع نسخة جديدة، الصفحة تقدر تقولنا: "أنا شغالة على `production`، نسخة `v1.1.0`، من commit رقم كذا."
- `src/app.ts`: بنفصل فيها الـ `createApp()` factory عن `app.listen()`. الحتة دي حركة نظيفة جداً عشان لما نيجي نعمل integration tests بـ **Supertest**، نقدر نختبر الـ API من غير ما نفتح port فعلي على الجهاز!
- جوه `src/app.ts` هتلاقي أربع حاجات أساسية:
  - `GET /health`: دي أهم endpoint في أي مشروع رايح production. بترجع `{ status: 'ok', version, commit, environment, uptimeSeconds }`. دي اللي Docker والـ CD script هيستخدموها عشان يتأكدوا إن الـ container صاحي وتمام.
  - `GET /api/version`: بترجع معلومات النسخة.
  - `GET /api/courses` و `GET /api/courses/:id` و `POST /api/courses`: catalog الكورسات بتاعتنا وفيه validation نظيف في `src/utils/validation.ts`.
  - و `express.static(publicDir)` بتعرض `public/index.html`.
- `src/server.ts`: فيها **graceful shutdown** بتستمع لـ `SIGTERM` و `SIGINT`. ليه دي تهمنا في Docker و CI/CD؟ عشان لما الـ container يتبدل وقت الـ deploy، يقفل الـ connections بنضافة بدل ما يتقتل فجأة ويقطع request شغال.

`[SCREEN: VS Code — tests/validation.test.ts & tests/app.test.ts]`

وفي `tests/` عندنا نوعين من الاختبارات:
- **Unit Tests** في `validation.test.ts`: بتختبر `slugifyTitle` و `validateCreateCourse` كـ pure functions.
- **Integration Tests** في `app.test.ts`: بتبعت HTTP requests حقيقية للـ Express app بـ Supertest على `/health` و `/api/courses` وتتحقق من الـ status codes والـ JSON.

يلا نشغل الـ app محلياً الأول عشان نطمن إنه شغال!

`[SCREEN: VS Code Integrated Terminal]`

`[COMMAND]`
```powershell
npm ci
npm run check
```

`[PAUSE: 5s — wait for lint, typecheck, tests, and build to pass]`

ممتاز! كل حاجة خضراء. دلوقتي نشغل السيرفر ونفتح المتصفح على `http://localhost:3000`.

`[COMMAND]`
```powershell
npm run dev
```

`[SCREEN: Browser — http://localhost:3000]`

بص الجمال! صفحة Sprout Up البسيطة دي بتعرضلك:
- الـ Environment: `LOCAL`
- الـ Version: `1.0.0-dev`
- الـ Git SHA: `local`
- الـ Status badge: `✓ Healthy & Ready`
- الكورسات مع بحث وفلترة، وفورم تجرب بيها `POST /api/courses`.

تخيل بقى لما الصفحة دي تبقى شغالة على سيرفر لايف على بورت `26436` وتقولك `PRODUCTION` ورقم النسخة `v1.0.0` والـ SHA الحقيقي بتاع الـ commit! نرجع للـ terminal ونوقف السيرفر بـ `Ctrl+C`.

---

## [00:26 – 00:36] Writing Our Very First Workflow Live From a Blank File!

`[SCREEN: VS Code — Terminal]`

ملاحظة قبل ما نبدأ: بما إننا حاميين `main` بـ **Branch Ruleset**، هنعمل branch تجريبية صغيرة نكتب عليها أول ملف **من الصفر** ونشوفه يشتغل لايف في Actions:

`[COMMAND]`
```bash
git checkout -b demo/01-hello-workflow
```

`[SCREEN: VS Code — create a NEW empty file .github/workflows/hello.yml]`

أي GitHub Actions workflow لازم تتحط في المسار الثابت ده بالظبط: **`.github/workflows/`**.
هنعمل ملف فاضي اسمه `hello.yml` ونكتبه سطر سطر مع بعض (فاكر قاعدة YAML؟ **مسافتين indentation، مش Tabs!**):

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

ركز في كل سطر وإنت بتكتبه:
- **`name: Hello Sprout Up`**: الاسم اللي هيبان جوه تاب Actions على GitHub.
- **`on:`**: إمتى يشتغل؟
  - `push` على `branches: [main, "demo/**"]` — عشان يشتغل فوراً لما نرفع الـ branch دي!
  - `pull_request` على `main`.
  - `workflow_dispatch:` — بتظهرلك زرار **Run workflow** جوه GitHub عشان تشغله يدوي وقت ما تحب.
- **`jobs:`**: جواها job اسمها `greet` (الـ ID البرمجي)، واسم العرض بتاعها `Say Hello`.
- **`runs-on: ubuntu-latest`**: GitHub بيجيبلك جهاز Linux نضيف تماماً في السحابة، يشغل عليه خطواتك، وبعد ما يخلص يمسحه خالص!
- **`steps:`**: خطوة واحدة بتستخدم `run: |` عشان نكتب أكتر من سطر bash.
- والمتغيرات اللي بتبدأ بـ `GITHUB_`: زي `GITHUB_REF_NAME` و `GITHUB_SHA` — GitHub بيحطها لك أوتوماتيك في كل run!

يلا نعمل commit و push ونشوف السحر بيحصل **لايف قدامنا**!

`[COMMAND]`
```bash
git add .github/workflows/hello.yml
git commit -m "demo: add first hello workflow from scratch"
git push -u origin demo/01-hello-workflow
```

`[SCREEN: Browser — GitHub repo -> Actions tab -> Hello Sprout Up]`

`[PAUSE: 8s — click into the running/completed workflow run]`

بصوا! أول ما عملنا `push`، الـ workflow اشتغل لوحده في ثواني!
نفتح `Hello Sprout Up` ← `Say Hello` ← `Print greeting and runner info`:
- `Ahlan ya handasa from Sprout Up CI!`
- `OS: Linux x86_64`
- `Branch: demo/01-hello-workflow`
- ورقم الـ `Commit` بتاعنا بالظبط!

ألف مبروك — إنت كده كتبت وشغلت أول GitHub Actions workflow في حياتك **من ملف فاضي تماماً** على runner فعلي في السحابة!

دلوقتي نرجع على `main` ونشيل الـ branch التجريبية (عشان `main` يفضل نضيف)، ونشوف إزاي في الشغل الحقيقي بنحول الملف البسيط ده لـ **CI pipeline كاملة**!

`[COMMAND]`
```bash
git checkout main
```

*(وملاحظة للطلبة: نفس الملف ده محفوظ عندكم في `.github-step-by-step/01-hello-workflow.yml`!)*

يلا بينا على Chapter 3!
