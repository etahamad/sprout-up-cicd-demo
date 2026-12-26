# Chapter 2 — Demo App Tour & First Workflow (`00:14 – 00:30`)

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

## [00:21 – 00:30] Pushing Our First Workflow (`01-hello-workflow.yml`)

`[SCREEN: VS Code — Explorer & .github/workflows/]`

ملاحظة مهمة قبل ما نكمل: أنا حاططلكم في الـ repo فولدر اسمه `.github-step-by-step/` فيه لقطات متدرجة لكل مرحلة من مراحل الكورس، عشان تقدروا تتبعوا بسهولة من غير ما تتوهوا.

يلا نعمل أول workflow لينا من الصفر بإيدينا.
أي GitHub Actions workflow لازم تتحط في المسار ده بالظبط:
`.github/workflows/`

هسمي الملف `hello.yml`. (خدوا بالكم من مسافات الـ **YAML indentation** — مسافتين مش Tabs، دي أكتر غلطة بتوقع المبتدئين!).

`[SCREEN: VS Code — create/copy .github/workflows/hello.yml from .github-step-by-step/01-hello-workflow.yml]`

تعالوا نقرأ الملف سطر سطر:

```yaml
name: Hello Sprout Up

on:
  push:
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

ركز في كل سطر:
- **`name: Hello Sprout Up`**: ده الاسم اللي هيبان جوه تاب Actions على GitHub.
- **`on:`**: إمتى يشتغل؟
  - `push` على `branches: [main]` — أي push تروح لـ `main`.
  - `workflow_dispatch:` — دي بتظهرلك زرار **Run workflow** جوه GitHub عشان تقدر تشغله يدوي وقت ما تحب.
- **`jobs:`**: جواها job اسمها `greet` (ده الـ ID البرمجي بتاعها)، والـ display name بتاعها `Say Hello`.
- **`runs-on: ubuntu-latest`**: GitHub بيجيبلك جهاز Linux نضيف تماماً في السحابة، يشغل عليه خطواتك، وبعد ما يخلص يمسحه خالص! يعني كل run بتبدأ على بياض — مفيش حاجة من تشغيل قديم بتأثر على الجديد.
- **`steps:`**: فيها خطوة واحدة بتستخدم `run: |` (علامة الـ pipe دي عشان نكتب أكتر من سطر bash).
- وشوف المتغيرات اللي بتبدأ بـ `GITHUB_`: زي `GITHUB_REF_NAME` و `GITHUB_SHA` — دي **default environment variables** GitHub بيحطها لك أوتوماتيك في كل run!

يلا نعمل commit و push ونشوف السحر بيحصل.

`[COMMAND]`
```powershell
git add .github/workflows/hello.yml
git commit -m "ci: add first hello workflow"
git push origin main
```

`[SCREEN: Browser — GitHub repo -> Actions tab]`

`[PAUSE: 5s — click into the running/completed workflow run]`

بصوا! أول ما عملنا `push`، الـ workflow اشتغل لوحده في ثواني.
نضغط على `Hello Sprout Up` ← بعدين `Say Hello` ← بعدين نفتح step `Print greeting and runner info`.

أهيه قدامنا:
`Ahlan ya handasa from Sprout Up CI!`
`OS: Linux x86_64`
`Branch: main`
ورقم الـ `Commit` بتاعنا بالظبط!

ألف مبروك — إنت كده شغلت أول GitHub Actions workflow في حياتك على runner فعلي في السحابة.

بس طبعاً في الشغل الحقيقي، مش هنقول للـ runner يطبع "أهلاً يا هندسة". إحنا عايزينه يمسك الكود بتاعنا، ينزله عنده، يثبت الـ packages، يشغل ESLint و TypeScript و Vitest و Build.

وده اللي هنبنيه حالاً في الـ Chapter الجاي!
