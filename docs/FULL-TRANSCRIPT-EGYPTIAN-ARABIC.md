# Sprout Up — CI/CD with GitHub Actions (Full 2-Hour Egyptian Arabic Teleprompter Script)

# Chapter 1 — Intro, CI/CD Mental Model & Basics Primers (`00:00 – 00:20`)

**Duration**: ~20 minutes  
**Assets**: Camera + `docs/slides.html` (Slides 1 → 8)

---

## [00:00 – 00:03] Hook & Welcome

`[CAMERA]`

أهلاً بيكم يا شباب في كورس جديد على **Sprout Up**.

لو إنت طالب حاسبات ومعلومات، أو لسه متخرج، أو حتى بدأت أول شغلانة ليك كـ Software Engineer… أكيد سمعت الناس في الشركات أو في إعلانات الشغل بيقولوا جملة واحدة تقريباً في كل حتة:
**"لازم تكون عارف CI/CD."**

وساعات الواحد وهو لسه بيبدأ، بيسمع الاختصار ده فيتخض. يحس إنه محتاج يكون DevOps Engineer عنده عشر سنين خبرة، ولا حافظ Kubernetes ومية أداة عشان يفهمه.

الحقيقة؟ الموضوع أبسط وأمتع بكتير مما تتخيل.

في الساعتين الجايين دول، إحنا مش هنتكلم كلام نظري ومش هنقف عند `echo "Hello World"`. إحنا هنبني مع بعض **pipeline حقيقية من الصفر لحد سيرفر لايف** باستخدام **GitHub Actions**.

هنمسك application مبني بـ **Node.js** و **TypeScript** و **Express**، وهنعديه على كل المراحل اللي بتحصل في الشركات بجد:
- Automated Linting و Typecheck و Tests و Matrix Builds على أكتر من نسخة Node.
- هنعمل Caching عشان الـ pipeline تبقى سريعة.
- هنقفل الـ `main` branch بـ Branch Protection، ونكسر test بالقصد عشان تشوف بعينك إزاي الـ CI بيوقف الغلطة قبل ما توصل للـ users.
- بعدين هنعمل Docker image نضيفة ومحمية (multi-stage، مش root)، ونرفعها على **GHCR**.
- هنعمل Security scanning بـ **Trivy** و **CodeQL** و **Dependabot**، وهنحكي عن غلطة security حقيقية حصلت عشان تفهم ليه الناس بتشدد على التفاصيل دي.
- وبعدين نعمل **Deploy** لايف على سيرفر حقيقي عن طريق SSH، بـ **Staging** وبعدها **Approval** يدوي وبعدها **Production** شغال قدامك على المتصفح على بورت `26436`.
- وأخيراً هنعمل **SemVer Releases** و **Discord Notifications** و **Rollback** يرجع النسخة القديمة في أقل من تلاتين ثانية، ونشوف لمحة على الـ **Reusable Workflows**.

كل ده معمول مخصوص ليك كطالب أو fresh grad في مصر عشان لما تطلع من الكورس ده وتقعد في إنترفيو، متبقاش حافظ تعريفات — تبقى عملتها بإيدك وشايفها قدامك.

يلا بينا نبدأ.

---

## [00:03 – 00:06] Slide 1 & Slide 2 — The Problem ("It Works on My Machine")

`[SCREEN: docs/slides.html — Slide 1: Cover]`

ده اسم الكورس بتاعنا: **CI/CD with GitHub Actions** على **Sprout Up**. الـ stack زي ما قلنا: **Node.js + TypeScript + Express + Vitest + Docker**، والهدف النهائي إننا نرفع على سيرفر فعلي على بورت `26436`.

`[SCREEN: docs/slides.html — Slide 2: "It works on my machine…"]`

خلينا نرجع خطوة لورا قبل أي كود ونسأل سؤال مهم جداً: **ليه أصلاً اخترعوا الـ CI/CD؟**

تخيل معايا سيناريو بيحصل في مشاريع التخرج وفي الشركات اللي لسه معندهاش automation.

إنت وصاحبك شغالين على نفس المشروع. إنت كتبت feature، عملت لها `git push` على `main`، بس نسيت تشغل الـ tests. أو إنت عندك Node 22 على جهازك، والسيرفر لسه شغال بـ Node 20. أو رفعت الملفات بإيدك عن طريق FTP أو SSH على السيرفر… وفجأة السايت وقع!

أول جملة بتتقال إيه؟ **"يا جماعة والله شغال على جهازي!"**

والمشكلة الأكبر مش بس إنها وقعت. المشكلة:
- مين راجع الكود قبل ما يدخل `main`؟
- مين اتأكد إن الـ build نجح ومفيش TypeScript error؟
- لو الكود ده بوّظ الـ production يوم الخميس بالليل، هترجع للنسخة اللي كانت شغالة الصبح إزاي؟ هتفتكر إنت غيرت أنهي ملفات على السيرفر؟

الـ **CI/CD** جه يحل القصة دي كلها بطريقة منظمة ومملة — والممل في الـ deployment ده نعمة! إنت مش عايز إثارة وأكشن وإنت بترفع كود للعملاء. إنت عايز كل خطوة تبقى predictable ومتكررة بنفس النتيجة كل مرة.

ببساطة:
- كل **Pull Request** بيتفحص أوتوماتيك قبل ما يتعمله merge.
- الكود المكسور ممنوع يدخل `main` أصلاً.
- الـ app بيتحط في **Docker image** ثابتة (immutable) بتتبني مرة واحدة وتشتغل في أي مكان بنفس الشكل.
- ولو حصل أي مصيبة، عندك زرار أو أمر **rollback** يرجعك لآخر نسخة سليمة في ثواني.

---

## [00:06 – 00:10] Slide 3 — CI vs Continuous Delivery vs Continuous Deployment

`[SCREEN: docs/slides.html — Slide 3: CI vs Delivery vs Deployment]`

ركز معايا في الـ slide دي تحديداً، عشان ده حرفياً من أكتر أسئلة الإنترفيو اللي بتتسأل لـ fresh graduates في backend و DevOps و full-stack.

كلمة **CI/CD** عبارة عن حاجتين — والتانية ليها معنيين:

أول حاجة: **CI — Continuous Integration (التكامل المستمر)**.
دي معناها إن المبرمجين بيدمجوا كودهم في الـ repository بشكل متكرر — يومياً أو كذا مرة في اليوم — ومع كل دمج (أو Pull Request)، في سكريبت أوتوماتيك بيشتغل يعمل check على الكود:
- يشغل **lint** عشان التنسيق والأخطاء البسيطة.
- يشغل **typecheck** يتأكد إن مفيش أخطاء Types.
- يشغل **automated tests** يتأكد إن مفيش حاجة اتكسرت.
- يعمل **build** يتأكد إن المشروع بيتجمع فعلاً.

الهدف من الـ **CI** إنك تكتشف الغلطة بدري — بعد دقيقتين من كتابتها — مش بعد أسبوعين يوم التسليم.

تاني حاجة: الـ **CD**، وهنا الناس بتلخبط بين مصطلحين مهمين أوي:

1. **Continuous Delivery (التسليم المستمر)**:
   الكود بتاعك بعد ما يعدي الـ CI والـ security scan، بيتجهز أوتوماتيك، ويتبني Docker image، وممكن يترفع أوتوماتيك على بيئة **Staging** (نسخة مطابقة للـ production عشان نجرب عليها). بس عشان يوصل للـ **Production** وللمستخدمين الحقيقيين… **في بني آدم بيدوس Approve**. يعني الكود دايماً جاهز للرفع (always deployable)، بس قرار الإطلاق الأخير في إيد إنسان أو team lead.

2. **Continuous Deployment (النشر المستمر)**:
   دي خطوة أبعد: **مفيش أي زرار approve يدوي**. لو الكود عدى كل الـ tests وكل الـ checks والـ staging smoke test بنجاح، بيترفع أوتوماتيك فوراً على الـ **Production**! وده الشركات الكبيرة اللي عندها test coverage عالية جداً و monitoring قوي بتستخدمه عشان تعمل عشرات أو مئات الـ deploys في اليوم.

طب إحنا في كورس النهاردة هنبني أنهي واحدة؟
هنبني **Continuous Delivery** بـ **Approval Gate** حقيقية جوه GitHub Environments، لإن ده الـ default الآمن والعملي لأغلب الشركات والـ startups خصوصاً وإنت بتبدأ. وكمان هوريك إزاي لو شيلت الـ approval ده تبقى قلبتها **Continuous Deployment**.

لو اتسألت في إنترفيو: "إيه الفرق بين Continuous Delivery و Continuous Deployment؟"
جاوب في سطر واحد واثق:
"الاتنين بيأتمتوا كل حاجة من بعد الـ CI لحد تجهيز النسخة للرفع؛ الفرق الوحيد إن **Delivery** فيها manual approval gate قبل الـ production، بينما **Deployment** بتطلع على الـ production أوتوماتيك من غير تدخل بشري طالما كل الفحوصات خضراء."

إجابة 10/10!

---

## [00:10 – 00:14] Slide 4 & Slide 5 — GitHub Actions Anatomy & Master Blueprint

`[SCREEN: docs/slides.html — Slide 4: GitHub Actions Anatomy]`

طب ليه اخترنا **GitHub Actions** تحديداً؟
مش لإنها الوحيدة — في أدوات تانية ممتازة زي **GitLab CI** و **Jenkins** و **Azure DevOps** و **CircleCI**. لكن **GitHub Actions** موجودة أصلاً جوه نفس المكان اللي كودك فيه، ليها free tier محترمة جداً للـ public repos، وكل المفاهيم اللي هتتعلمها النهاردة هي بالظبط نفس المفاهيم في أي أداة تانية. اللي بيفهم GitHub Actions كويس، لو دخل شركة شغالة GitLab CI بيتأقلم في يومين.

خلينا نعرف الـ **6 كلمات الأساسية** في GitHub Actions، ومفيش غيرهم تقريباً:

1. **Event (`on:`)**: ده الحدث اللي بيصحي الأوتوميشن. ممكن يكون `push` على branch معين، أو `pull_request` اتفتح، أو `tag` جديد زي `v1.0.0`، أو `schedule` (زي cron job تشتغل كل أسبوع)، أو `workflow_dispatch` يعني زرار إنت تدوسه بإيدك تشغّل بيه الـ workflow.

2. **Workflow**: ده ملف **YAML** بيتحط في مكان ثابت جداً جوه مشروعك: `.github/workflows/`. أي ملف `.yml` أو `.yaml` هناك، GitHub بيقراه أوتوماتيك كـ workflow. تقدر تحط أكتر من ملف: واحد للـ CI، واحد للـ CD، واحد للـ Security، واحد للـ Releases، واحد للـ Rollback.

3. **Job & Runner**: جوه الـ workflow بيبقى في **Job** واحدة أو أكتر. كل Job بتشتغل على جهاز virtual machine نضيف تماماً اسمه **Runner** (زي `ubuntu-latest`). خلي بالك من معلومة مهمة جداً:
   - الـ Jobs في العادي بتشتغل **parallel** (في نفس الوقت) على أجهزة مختلفة، ومش شايفين ملفات بعض إلا لو إنت نقلتها كـ artifact.
   - ولو عايز Job تستنى Job تانية، بتستخدم كلمة `needs:`.

4. **Steps**: جوه كل Job في خطوات بتشتغل **بالترتيب** (sequential) على نفس الـ runner. الخطوة يا إما أمر shell عادي بتكتبه بـ `run:`، يا إما action جاهزة من المجتمع أو من GitHub نفسه بتستدعيها بـ `uses:`.

5. **Secrets & Vars**: عمرنا ما بنكتب باسورد ولا SSH key جوه ملف YAML أو جوه Git! الحاجات السرية بنحطها في **Secrets** (بتبقى مشفرة ومستحيل تبان في الـ logs)، والحاجات العادية اللي مش سرية زي رابط الـ app بنحطها في **Vars**.

6. **Concurrency**: دي أداة ذكية بتخليك تقول لـ GitHub: "لو المبرمج عمل 3 pushes ورا بعض على نفس الـ PR، وقف القديم وسيب آخر واحد بس يشتغل" — بس في الـ **Deploy**، العكس! بنقول `cancel-in-progress: false` عشان عمرك ما تقطع deploy في نصها!

`[SCREEN: docs/slides.html — Slide 5: Master Architecture]`

دي بقى خريطة الساعتين كلهم. احفظ الصورة دي في دماغك عشان كل ما نخلص جزء هنرجع نبص إحنا وصلنا فين:
1. كود بيتعمله **PR / Push**.
2. يدخل **CI Checks**: lint، typecheck، matrix tests على Node 20 و 22، build.
3. بعد ما يعدي ويدخل `main`: نبني **Docker image**، نفحصها بـ **Trivy**، ونرفعها على **GHCR**.
4. تنزل أوتوماتيك على **Staging** لايف على بورت **`28816`** (`http://nl-ams05.altare.global:28816`) ويتعملها healthcheck.
5. تقف عند **Approval Gate** في GitHub Environments.
6. أول ما توافق، تنزل على **Production** لايف على بورت **`26436`** (`http://nl-ams05.altare.global:26436`)، ولو الـ `/health` فشل يحصل **auto-rollback** لوحده!
7. وعلى الجنب في **CodeQL** و **Dependabot** و **Discord Notifications** و **SemVer Releases** و **Reusable Workflows**.

---

## [00:14 – 00:20] Quick Primers From Scratch (Git, YAML, Env Vars & SSH)

`[SCREEN: docs/slides.html — Slide 5: Git & Pull Request Flow]`

قبل ما نفتح VS Code ونكتب كود، عايز أدي 6 دقايق سريعة لـ **3 أساسيات** لو كنت لسه بتبدأ من الصفر:

أول حاجة: **Git & Pull Request Flow**.
في الشركات، `main` ده خط أحمر — محدش بيكتب عليه مباشرة! الخطوات دايماً كده:
1. بتقف على `main` وتاخد منه **branch** جديد (`git checkout -b feat/my-fix`).
2. تعدل، تعمل `commit`، وتعمل `push` للـ branch على GitHub.
3. تفتح **Pull Request (PR)** تقول فيها: "يا جماعة أنا خلصت التعديل ده، عايز أدمجه مع `main`."
4. أول ما تفتح الـ PR، الـ **CI** بيشتغل أوتوماتيك وزميلك يعمل review.
5. لما كل حاجة تبقى خضراء، بندوس **Squash and merge** فتدخل `main` كـ commit واحدة نضيفة.
6. ولما نيجي نطلع نسخة رسمية، بنحط عليها **`git tag v1.0.0`**.

`[SCREEN: docs/slides.html — Slide 6: YAML Basics]`

تاني حاجة: **YAML في دقيقتين**.
كل ملفات GitHub Actions مكتوبة بلغة بسيطة اسمها **YAML** — ودي مش لغة برمجة، دي بس ملف إعدادات زي JSON بس من غير أقواس كتير. احفظ فيها 4 قواعد بس:
1. **Key / Value**: لازم مسافة بعد النقطتين (`name: CI`).
2. **Indentation**: دايماً **مسافتين (2 spaces)** — **إياك تستخدم Tabs!** الـ indentation هي اللي بتحدد مين جوه مين.
3. **Lists**: أي قائمة بتبدأ بشرطة ومسافة (`- item`).
4. **Multiline commands**: علامة `|` بتسمحلك تكتب أكتر من سطر أوامر ورا بعض.

وتلات فخاخ مشهورة خلي بالك منهم:
- اكتب أرقام الإصدارات بين quotes زي `"20"` أو `"3.10"` (عشان من غيرها `3.10` بتتحول لرقم `3.1`!).
- `${{ ... }}` دي تعبيرات GitHub بيحسبها قبل ما يشغل الأمر.

`[SCREEN: docs/slides.html — Slide 7: Environment Variables & SSH Keys]`

تالت حاجة: **Environment Variables و SSH Keys بالكلام البلدي**.
- **Environment Variables** (زي `PORT` و `APP_ENV` و `APP_VERSION`): دي بتخليك تشغل **نفس الكود** محلياً وعلى staging وعلى production من غير ما تعدل سطر كود واحد — بتغير الإعدادات من بره بس! وملف `.env` عمره ما يدخل Git أبداً.
- **SSH Keys** — افتكرها بمثال **القفل والمفتاح**:
  - الـ **Public Key** (`.pub`): ده **القفل** — بتحطه جوه السيرفر (`authorized_keys`). مش سر، عادي أي حد يشوفه.
  - الـ **Private Key**: ده **المفتاح** نفسه — بتحطه متشفر جوه GitHub Secrets، وده **ممنوع** يظهر على الشاشة أو يدخل Git!
  - وعملنا **deploy key** مخصوص للـ CI/CD عشان لو احتجت تلغيه، تمسح القفل بتاعه من غير ما تقفل نفسك بره السيرفر!

يلا بقى نقفل الـ slides ونفتح VS Code — وهنكتب أول workflow لينا **من ملف فاضي تماماً بإيدينا**!


---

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


---

# Chapter 3 — Real CI Pipeline, Caching & Matrix (`00:30 – 00:50`)

**Duration**: ~20 minutes  
**Assets**: VS Code (`02-ci-lint-typecheck-test.yml` -> `ci.yml`) + GitHub Actions tab + `docs/slides.html` (Slide 6)

---

## [00:30 – 00:37] Step 02 — Your First Real CI Pipeline

`[SCREEN: VS Code — open .github-step-by-step/02-ci-lint-typecheck-test.yml]`

تعالوا نبدأ بالنسخة البسيطة الأول (`02-ci-lint-typecheck-test.yml`) عشان نفهم الفكرة، وبعدين نقارنها بالنسخة الكاملة في `.github/workflows/ci.yml` زي ما بيحصل في الواقع.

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

`[SCREEN: Browser — GitHub Actions tab — open the latest green CI run]`

*(وكمان لما تعمل push للنسخة البسيطة دي عندك، هتلاحظ إنها بتشتغل ورا بعض — بس في `ci.yml` الكاملة اللي هنفتحها دلوقتي هتلاقيها أسرع وأنضف بكتير!)*

بص كده على المشاكل الأربعة لو سبنا النسخة البسيطة (`02`) في شركة كبيرة:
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

`[SCREEN: Browser — GitHub Actions tab — open the completed CI run summary]`

*(ولما تطبق التعديلات دي وتعمل pushين ورا بعض، هتلاقي GitHub يلغي الـ run القديم لوحده ويطلعلك `Cache restored` في الـ logs!)*

شوفوا الرسمة الحلوة اللي GitHub Actions رسمها في الـ run بتاعتنا:
`Lint & Typecheck` و `Test (Node 20)` و `Test (Node 22)` و `Dependency Audit` شغالين **جنب بعض parallel**، والأسهم طالعة من `Lint` و `Test` رايحة لـ **`Build TypeScript`**.

ولو فتحنا الـ Summary بتاعت الـ run، ننزل تحت نلاقي **Artifacts**:
- `coverage-report-node-22`
- `dist-bundle`

ولو فتحنا لوج خطوة `Setup Node.js` في المرة التانية هتلاقيها كاتبة `Cache restored from key...`!

كده بقى عندنا CI pipeline محترمة جداً. بس في سؤال خطير جداً دلوقتي:
**ماذا لو مبرمج في التيم عمل PR وفيها test مكسور… ورغم إن الـ check أحمر، داس على زرار Merge؟**

تعالوا نقفل الثغرة دي فوراً في Chapter 4!


---

# Chapter 4 — Branch Protection & Failure Debugging (`00:50 – 01:02`)

**Duration**: ~12 minutes  
**Assets**: GitHub Settings (Rulesets) + VS Code (`tests/validation.test.ts`) + Pull Requests tab

---

## [00:50 – 00:54] Protecting `main` with GitHub Branch Rulesets

`[SCREEN: Browser — GitHub repo -> Settings -> Rules -> Rulesets]`

يا شباب، الـ CI لوحده عامل زي إشارة مرور من غير مخالفة! لو المبرمج يقدر يشوف علامة الـ `✗` الحمراء وبرضه يعمل Merge على `main` أو يعمل `git push --force`، يبقى إحنا معملناش حماية حقيقية.

عشان كده في كل شركة، بنعمل **Branch Protection** (أو **Ruleset** في واجهة GitHub الحديثة).

خلينا نمشي عليها خطوة بخطوة قدامكم:
1. نروح **Settings** → **Rules** → **Rulesets** → **New ruleset** → **New branch ruleset**.
2. نسميها `Protect main` ونخلي الـ **Enforcement status** على **`Active`**.
3. تحت **Target branches** نختار **Add target** → **Include default branch** (اللي هو `main`).
4. دلوقتي نفعّل القواعد المهمة:
   - **Require a pull request before merging**: يعني ممنوع أي حد يعمل `git push` مباشر على `main`! كل تعديل لازم ييجي من PR. *(أنا هخلي Required approvals على `0` هنا عشان بس أسجل لوحدي وأقدر أعمل merge قدامكم، بس في الشركات بنخليها `1` أو `2` عشان زميلك يعمل Code Review الأول!)*
   - **Require status checks to pass**: وهنا نختار **Require branches to be up to date before merging** ونضيف الـ checks بتوعنا بالاسم اللي طلع من `ci.yml`:
     - `Lint & Typecheck`
     - `Test (Node 20)`
     - `Test (Node 22)`
     - `Build TypeScript`
   - **Block force pushes**: محدش يمسح تاريخ Git على `main`!
   - **Restrict deletions**: محدش يمسح `main` بالغلط!
5. ندوس **Create**.

*(ملاحظة سريعة: لازم الـ `ci.yml` يكون اشتغل مرة على الأقل قبل الخطوة دي عشان أسماء الـ checks تظهرلك في البحث!)*

---

## [00:54 – 00:59] Intentional Failure Demo — Watching CI Save `main`

`[SCREEN: VS Code Terminal & tests/validation.test.ts]`

أجمل لحظة في الكورس: تعالوا نعمل غلطة **بالقصد** عشان تشوف بعينك إزاي الـ pipeline بتصطادها وتمنعها من الوصول لـ `main`.

أول حاجة، نعمل branch جديد (عشان إحنا أصلاً قفلنا الـ push المباشر على `main`):

`[COMMAND]`
```powershell
git checkout -b feat/broken-test
```

نفتح ملف `tests/validation.test.ts`، وفي أول test بتاع `slugifyTitle`، هنغير القيمة المتوقعة لـ `'ci-cd-WRONG'`.

`[SCREEN: VS Code — edit tests/validation.test.ts line 6]`

نحفظ الملف ونعمل commit و push للـ branch الجديد:

`[COMMAND]`
```powershell
git add tests/validation.test.ts
git commit -m "test: intentionally break slugify assertion for CI demo"
git push -u origin feat/broken-test
```

`[SCREEN: Browser — GitHub repo -> Pull Requests -> Compare & pull request]`

نفتح Pull Request من `feat/broken-test` رايح على `main`.
*(خدوا بالكم من الـ template اللي ظهر لوحده في وصف الـ PR! ده جاي من ملف `.github/pull_request_template.md` — حركة تنظيمية شيك جداً في أي فريق!)*

ندوس **Create pull request**.

`[PAUSE: 10s — wait for CI checks to run and turn red]`

بص الجمال! بص المنظر ده:
- `Lint & Typecheck`: **✓ أخضر** (الـ syntax والـ types تمام!).
- `Test (Node 20)`: **✗ أحمر!**
- `Test (Node 22)`: **✗ أحمر!**
- `Build TypeScript`: **Skipped** (مشتغلتش أصلاً لإنها محتاجة `needs: [lint-and-typecheck, test-matrix]` — وفرنا وقت ومصادر!).
- وتحت خالص… زرار **Merge pull request** **مقفول تماماً!**

*(نقطة مهمة ليك وإنت بتشتغل في أي شركة: متخافش من الـ logs الحمراء! تعالوا نتعلم نقرأ الـ failure log صح.)*

نضغط **Details** جنب `Test (Node 22)`.
تطلع لنا الشاشة السوداء بتاعت الـ runner. **متعملش scroll عشوائي!** انزل على أول خطوة عليها علامة `✗` حمراء (`Run tests with coverage`).

هتلاقي **Vitest** مطلعلك الإجابة بوضوح تام:
- Expected: `"ci-cd-WRONG"`
- Received: `"ci-cd-with-github-actions"`
في ملف `tests/validation.test.ts` سطر 6!

حتى لو معملتش الـ bug بنفسك — أول ما تبص على كلمة **AssertionError** و **Expected vs Received** بتعرف المشكلة في 10 ثواني.

---

## [00:59 – 01:02] Fixing the PR & Merging Safely

`[SCREEN: VS Code — restore tests/validation.test.ts]`

نرجع السطر 6 لقيمته الصح `'ci-cd-with-github-actions'`، نحفظ، ونعمل commit و push على **نفس الـ branch** (`feat/broken-test`) — مش بنقفل الـ PR ومش بنفتح واحدة جديدة!

`[COMMAND]`
```powershell
git add tests/validation.test.ts
git commit -m "fix: restore expected slugifyTitle assertion"
git push
```

`[SCREEN: Browser — Pull Request page]`

`[PAUSE: 10s — watch checks re-run automatically and turn green]`

أول ما عملنا push، GitHub Actions لقطت الـ commit الجديد أوتوماتيك، لغت أي run قديم لو كان لسه شغال، وعادت الـ checks من الأول!
وادي كل حاجة قلبت **أخضر**… وزرار **Merge pull request** فتح!

ندوس **Squash and merge** (أو **Merge pull request**) → **Confirm** → **Delete branch**.
*(ونصيحة سريعة: `Squash and merge` بيخلي تاريخ `main` نضيف جداً — كل feature عبارة عن commit واحدة واضحة بدل 15 commit مكتوب عليهم `fix typo` و `try again`!)*

بعدين نرجع محلياً على `main` ونسحب التعديل:

`[COMMAND]`
```powershell
git checkout main
git pull
```

تمام أوي! كده إحنا ضامنين إن أي كود على `main` **نضيف ومتجرب**.
الخطوة الجاية بقى: إزاي نحول الكود ده لـ **Docker image** جاهزة تتنقل وتشتغل على أي سيرفر في العالم، ونرفعها على **GHCR**!


---

# Chapter 5 — Hardened Docker & GHCR (`01:02 – 01:20`)

**Duration**: ~18 minutes  
**Assets**: `docs/slides.html` (Slide 7) + VS Code (`Dockerfile`, `.dockerignore`, `docker-compose.yml`, `04-docker-build-ghcr.yml`) + GitHub Packages tab

---

## [01:02 – 01:11] Walking Through a Production Multi-Stage `Dockerfile`

`[SCREEN: docs/slides.html — Slide 7: Multi-Stage Docker + Immutable Tags]`

وقفنا عند نقطة مهمة: الكود بتاعنا نجح في الـ CI ودخل `main`. طب ليه مانرفعش الكود نفسه على السيرفر ونشغل `npm install && npm run build && npm start` وخلاص؟

تعالوا نفكر فيها زي مهندسين:
- لو رفعت الكود نفسه على السيرفر: ممكن السيرفر يكون عليه Node 18 بدل 22.
- لو الـ `node_modules` نزلت بإصدار مختلف أو حصل مشكلة في الإنترنت وقت الـ deploy، الـ production يقع في نص الليل.
- لو احتجت ترجع للنسخة القديمة، هتضطر تعمل `git checkout` و `npm install` و `build` من الأول على السيرفر — وده بطيء وخطير!

الحل؟ **Build once, deploy anywhere.**
بنبني **Docker image** فيها الكود والـ runtime والـ dependencies مضغوطين ومختومين مرة واحدة في الـ CI، ونرفعها على **Container Registry** (اللي هو عندنا **GHCR — GitHub Container Registry**). بعد كده السيرفر شغلته بسيطة جداً: `docker pull` ← `docker run`!

`[SCREEN: VS Code — open Dockerfile and .dockerignore side by side]`

تعالوا نقرأ الـ `Dockerfile` بتاعنا حتة حتة عشان فيه تفاصيل **production-grade** مبتتشرحش في الكورسات السطحية:

```dockerfile
# Stage 1: Install deps & build TypeScript
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build
```

خد بالك من **ترتيب السطور** هنا! ده سر مهم أوي في **Docker Layer Caching**:
- إحنا عملنا `COPY package.json package-lock.json ./` و `RUN npm ci` **قبل** ما ننسخ `src/`!
- ليه؟ عشان في 95% من التعديلات إنت بتغير كود في `src/` ومش بتغير `package.json`. فـ Docker يستخدم الـ cached layer بتاعت `npm ci` وميعيدش تنزيل الـ packages من أول وجديد!

دلوقتي بص على **Stage 2 (`deps`) و Stage 3 (`runner`)** — وهنا في قصة حقيقية حصلت معانا وإحنا بنجهز الكورس ده!

```dockerfile
# Stage 2: Install production-only dependencies
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Stage 3: Minimal, hardened production runtime (no package managers, non-root)
FROM node:22-alpine AS runner

ARG APP_VERSION=1.0.0
ARG GIT_SHA=unknown

LABEL org.opencontainers.image.title="Sprout Up CI/CD Demo" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${GIT_SHA}"

ENV NODE_ENV=production \
    PORT=3000 \
    APP_ENV=production \
    APP_VERSION=${APP_VERSION} \
    GIT_SHA=${GIT_SHA}

WORKDIR /app

# Patch Alpine OS packages and strip unused package managers (npm/npx/corepack/yarn)
RUN apk upgrade --no-cache && \
    rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn* \
           /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=builder /app/dist ./dist
COPY public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health | grep -q '"status":"ok"' || exit 1

CMD ["node", "dist/server.js"]
```

**قصة حقيقية من تجهيز الكورس:**
أول مرة شغلنا **Trivy** على صورة **2-stage** عادية، فشل الـ build وطلع **39 ثغرة Critical/High**! ولما فتحنا التقرير اكتشفنا حاجة تصدم:
- **الكود والـ `node_modules` بتوعنا إحنا: 0 ثغرات!**
- **36 ثغرة** كانوا جوه `npm` اللي جاية متثبتة مع `node:22-alpine` (`tar`, `brace-expansion`, `cross-spawn`, `picomatch`, `sigstore`)!
- و **3 ثغرات** كانوا في packages جوه **Alpine 3.25.1** نفسها!

طب المهندس الشاطر يعمل إيه؟ يطفي Trivy؟ **لأ طبعاً!**
عملنا **3-stage build**: فصلنا `npm ci --omit=dev` في stage لوحدها (`deps`)، وفي الـ `runner` عملنا `apk upgrade --no-cache` وشيلنا `npm`/`npx`/`corepack`/`yarn` خالص لإن الـ container بتشغل `node dist/server.js` ومش محتاجة package manager أصلاً! الصورة صغرت، والـ attack surface قلت، و **Trivy عدت 100% خضراء!**

ركز في الـ 5 حركات الاحترافية دي — كل واحدة فيهم بتفرق في الـ CV والإنترفيو:
1. **3-stage build (`builder` → `deps` → `runner`)**: الـ dev tools و `npm` نفسها مش بيدخلوا الـ production container.
2. **`ARG APP_VERSION` و `GIT_SHA` متخزنين جوه `ENV`**: يعني كل Docker image **شايلة بطاقة هويتها جواها**! لما نعمل rollback بعد شوية لصورة `1.0.0`، الداشبورد لوحده هيرجع يقول `1.0.0` والـ SHA القديم من غير ما نقعد نلعب في متغيرات السيرفر!
3. **`USER node`**: أخطر غلطة للمبتدئين إنهم يشغلوا الـ container بـ `root`. لو لا قدر الله حصلت ثغرة جوه الـ Node app، المهاجم يبقى `root`! صورة Node Alpine جاية أصلاً بمستخدم غير مميز اسمه `node` — استخدمه!
4. **`HEALTHCHECK`**: Docker نفسه بيسأل `GET /health` كل 15 ثانية ويتأكد إن السيرفر فعلاً بيرد `"status":"ok"` — مش بس الـ process شغال!
5. **`.dockerignore`**: بص عليه — مانعين `.git` و `node_modules` و `.env` و `tests` و `docs` و `*.pem` و `*.key` من دخول الـ build context. أولاً بيسرّع الـ build، ثانياً **بيمنع أي secret محلي يتسرب جوه Docker image!**

---

## [01:11 – 01:20] Pushing Immutable Images to GHCR (`04-docker-build-ghcr.yml`)

`[SCREEN: VS Code — open .github-step-by-step/04-docker-build-ghcr.yml]`

دلوقتي عايزين GitHub Actions هي اللي تبني الـ Docker image وترفعها على **GHCR** (`ghcr.io/<username>/<repo>`).
الميزة الكبيرة في GHCR إنه **موجود جوه GitHub نفسه**، مجاني للـ public images، ومش محتاج تعمل أكونت Docker Hub ولا تولّد access token يدوي — بتستخدم **`GITHUB_TOKEN`** الجاهز!

بص على الصلاحيات فوق:
```yaml
permissions:
  contents: read
  packages: write
```
`packages: write` دي بس اللي بتسمح للـ job إنها ترفع صورة على GHCR.

ودلوقتي بص على الحتة الذكية دي في خطوة `vars`:
```bash
SHORT_SHA="$(echo "${GITHUB_SHA}" | cut -c1-7)"
IMAGE_LOWER="$(echo "ghcr.io/${GITHUB_REPOSITORY}" | tr '[:upper:]' '[:lower:]')"
echo "short_sha=${SHORT_SHA}" >> "${GITHUB_OUTPUT}"
echo "image_tag=sha-${SHORT_SHA}" >> "${GITHUB_OUTPUT}"
echo "image_name=${IMAGE_LOWER}" >> "${GITHUB_OUTPUT}"
```
هنا في **تفصيلتين** بيضيعوا ناس كتير أول مرة:
1. Docker / GHCR **بيرفض الحروف الكبيرة (uppercase)** في اسم الـ image! لو الـ GitHub username بتاعك فيه حرف capital زي `OmarDev`، الـ push هتفشل لو ماعملتش `tr '[:upper:]' '[:lower:]'`!
2. بنكتب النتايج في **`$GITHUB_OUTPUT`** عشان نستخدمها في خطوات تانية أو jobs تانية (زي `deploy-staging` و `deploy-production`).

وبعدها **قاعدة ذهبية تانية**:
ليه بنحط tag اسمه **`sha-abc1234`** ومش بنعتمد على **`:latest`** بس؟
تخيل إن `:latest` زي ورق sticky note بتشيله كل شوية وتحطه على آخر صندوق. لو عملت deploy مرتين ووقعت في التانية، لو كل اللي معاك هو `:latest` — **هترجع لإيه؟!** إنما **`sha-abc1234`** ده **immutable tag** (وسم ثابت عمره ما بيتغير): دايماً بيشاور على نفس الكود بالظبط!

وبص على caching بتاع Docker:
```yaml
cache-from: type=gha
cache-to: type=gha,mode=max
```
`docker/setup-buildx-action@v4` + `docker/build-push-action@v7` بيخزنوا Docker layers جوه cache بتاع GitHub Actions نفسه — تاني build بتخلص في ثواني بدل دقايق!

*(ملاحظة سريعة للـ local dev: لو عندك Docker على جهازك، بص على `docker-compose.yml` اللي جهزناه في الـ repo — نفس الـ hardening بالظبط: `read_only: true`، `tmpfs: /tmp`، `no-new-privileges:true`، وبورت `26436:3000`!)*

`[SCREEN: Browser — GitHub profile/repo -> Packages tab]`

بعد أول ما الـ job بتاعة `build-and-scan` (في `cd.yml` بعد شوية) تشتغل، لما تدوس على تاب **Packages** في GitHub هتلاقي الـ package بتاعتك موجودة بكل الـ tags (`sha-xxxxxxx`، `staging-latest`، وبعدين `1.0.0`، `1.1.0`!) وكمان أمر `docker pull` جاهز.

بس استنى… قبل ما نرفع أي Docker image للـ **GHCR** وللسيرفر الحقيقي، في سؤال أمني خطير:
**ماذا لو الـ base image (`node:22-alpine`) أو مكتبة جواها فيها ثغرة أمنية خطيرة (CVE)؟**

يلا نخش على **DevSecOps** في Chapter 6!


---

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


---

# Chapter 7 — CD to VPS (`altare`), Staging & Approvals (`01:32 – 01:50`)

**Duration**: ~18 minutes  
**Assets**: GitHub Settings (Secrets & Environments) + VS Code (`.github/workflows/cd.yml`, `scripts/deploy-node-release.sh`, `scripts/deploy-remote.sh`) + GitHub Actions tab + Live Browser (`:28816` staging & `:26436` prod) + Terminal (`ssh altare`)

---

## [01:32 – 01:37] Setting Up SSH Secrets & Environments Safely

`[CAMERA]`

يا شباب، دلوقتي هنوصل الـ GitHub Actions بتاعنا بسيرفر Linux حقيقي (**`altare`** — `nl-ams05.altare.global`) عن طريق SSH!

*(وقفة هندسية واقعية جداً بتحصل مع كل DevOps Engineer:*
السيرفر بتاعنا ده **Altare Sandbox** — يعني container بيشتغل من غير systemd ومن غير صلاحيات nested Docker daemon. فلو جربنا نشغل `dockerd` جواه مش هيشتغل!
طب المهندس الشاطر يعمل إيه؟ **يوقف؟** لا طبعاً!
1. الـ **CI** على GitHub Actions لسه بيبني الـ **Docker image** الكاملة، ويفحصها بـ **Trivy**، ويرفعها على **GHCR**!
2. والـ **CD** بتبعت الـ **release tarball** الثابتة (`dist/`, `public/`, `package.json`, `package-lock.json`, `.env.release`) على `altare` وتعمل **Atomic Symlink Release Deployment** بـ `scripts/deploy-node-release.sh` — نفس الأسلوب اللي بيشتغل بيه Capistrano و Vercel وكتير من سيرفرات الإنتاج الحقيقية!
3. وكمان حاططلك **`scripts/deploy-remote.sh`** في الـ repo عشان لو استأجرت KVM VPS كامل (زي Hetzner أو DigitalOcean) تقدر تبدل السطرين وتشغل Docker هناك فوراً!*)

`[SCREEN: Browser — GitHub Settings -> Secrets and variables -> Actions]`

أنا ضفت الـ Secrets دي قبل التسجيل (عمرنا ما نستخدم مفتاح SSH الشخصي — عملنا **dedicated deploy key** مخصوص للـ CI/CD):
- **`SSH_HOST`**: `nl-ams05.altare.global`
- **`SSH_USER`**: `root`
- **`SSH_PORT`**: `26433`
- **`SSH_PRIVATE_KEY`**: المفتاح الخاص بتاع الـ deploy.
- **`DISCORD_WEBHOOK_URL`**: (اختياري) رابط webhook للتنبيهات.

وتحت **Variables** ضفنا:
- **`PUBLIC_APP_URL`**: `http://nl-ams05.altare.global:26436`

`[SCREEN: Browser — GitHub Settings -> Environments]`

دلوقتي بص على الجمال في **Environments** — عندنا بيئتين **لايف في المتصفح**:
1. **`staging`**: `http://nl-ams05.altare.global:28816` — من غير approval، بتتحدث أوتوماتيك مع كل merge على `main`!
2. **`production`**: `http://nl-ams05.altare.global:26436` — فعّلنا عليها **`Required reviewers`** وحطينا اسمي، فبتقف وتستنى موافقة بشرية قبل ما تلمس بورت `26436`!

---

## [01:37 – 01:44] Walking Through `.github/workflows/cd.yml` & Atomic Symlinks

`[SCREEN: VS Code — open .github/workflows/cd.yml and scripts/deploy-node-release.sh]`

تعالوا نشوف **4 خطوات** جوه `.github/workflows/cd.yml`:

1. فوق خالص:
```yaml
concurrency:
  group: cd-main
  cancel-in-progress: false
```
هنا **`cancel-in-progress: false`** — ممنوع تقطع deploy في النص!

2. **Job 1: `build-and-scan`**
   - بتحسب `short_sha` و `image_tag=sha-xxxxxxx` و `app_version`.
   - بتبني `release.tar.gz` جواها `dist/` و `public/` و `package.json` و `package-lock.json` و `.env.release` (فيه `APP_VERSION` و `GIT_SHA`)، وبترفعها كـ **artifact**.
   - **وفي نفس الوقت** بتبني الـ **Docker image**، بتفحصها بـ **Trivy** (لو في ثغرة Critical/High ليها حل، **كل اللي بعدها بيقف!**)، وبترفعها على **GHCR**!

3. **Job 2: `deploy-staging` (`:28816`)**
   - بتستخدم **`actions/download-artifact@v8`** تنزل نفس الـ `release.tar.gz` بالظبط.
   - بـ **`appleboy/scp-action@v1`** بتبعت الـ tarball و `deploy-node-release.sh` للسيرفر.
   - بـ **`appleboy/ssh-action@v1.2.3`** بتشغل `deploy-node-release.sh deploy staging <tag> 28816 <tarball>`.

   *بص الفكرة العبقرية جوه `deploy-node-release.sh`:*
   ```
   /opt/sprout-up/production/
     releases/
       sha-a1b2c3d/
       v1.0.0/
       v1.1.0/
     current -> releases/v1.1.0
     previous -> releases/v1.0.0
     app.pid
     app.log
   ```
   كل release في فولدر مستقل وثابت! بنعمل symlink swap على `current`، نشغل Node بـ `setsid nohup ... </dev/null >> app.log 2>&1 &` (عشان الـ SSH session متعلّقش!)، ونضرب **`/health`** لحد 15 محاولة!
   ولو الـ `/health` فشل؟ **Auto-Rollback**: السكريبت نفسه بيرجع `current` لـ `previous` ويشغّل النسخة القديمة فوراً ويطلع `exit 1` عشان GitHub يبعتلك إنذار!

4. **Job 3: `deploy-production` (`:26436`)**
   - واقفة عند **`environment: production`** مستنية زرار الـ Approve!
   - نفس السكريبت بالظبط، على بورت **`26436`**!

5. **Job 4: `notify`**
   - على الـ job: `if: always()`، وعلى الـ step: `if: env.DISCORD_WEBHOOK_URL != ''` (معلومة مهمة: GitHub Actions مش بتسمح باستخدام `env.` جوه الـ `if:` على مستوى الـ job — لازم على مستوى الـ step!) عشان التنبيه يوصلك **في النجاح وفي الفشل**!

---

## [01:44 – 01:50] Live Deployment — Two Tabs Side by Side!

`[SCREEN: Browser — GitHub repo -> Actions tab -> CD workflow]`

`[PAUSE: 15s — watch build-and-scan finish, then deploy-staging turns green]`

يلا نتفرج على السحر بعنينا:
1. `Build, Scan & Push`: **✓ خضراء!**
2. `Deploy to Staging (altare :28816)`: **✓ خضراء!**
3. **`Deploy to Production (altare :26436)`**: **🟡 WAITING!**

دلوقتي افتح تابين جنب بعض:
- **Staging**: `http://nl-ams05.altare.global:28816` → **متحدثة فعلاً** وبتقول `STAGING` والـ SHA الجديد!
- **Production**: `http://nl-ams05.altare.global:26436` → **لسه على النسخة القديمة** لإنك لسه مدوستش Approve!

`[SCREEN: Browser — click Review deployments -> Approve and deploy]`

ندوس **`Review deployments`** ← نعلم على `production` ← **`Approve and deploy`**!

`[PAUSE: 10s — wait for deploy-production and notify to turn green]`

نعمل Refresh على **`http://nl-ams05.altare.global:26436`**…
**أهيه لايف قدامكم!**
- **`✓ Healthy & Ready`**
- **Environment**: **`PRODUCTION`**
- **Deployed Version** & **Git Commit SHA** متطابقين مع GitHub بالظبط!

وللتأكيد من جوه السيرفر بـ SSH:

`[COMMAND]`
```bash
ssh altare "ls -la /opt/sprout-up/staging /opt/sprout-up/production"
ssh altare "curl -s http://127.0.0.1:28816/health; echo; curl -s http://127.0.0.1:26436/health"
```

كده عندك **staging** و **production** لايف، مع Docker/Trivy/GHCR في الـ CI، ومع symlink rollback على السيرفر! يلا نقفل الكورس في Chapter 8 بـ **SemVer Releases** و **Discord** و **1-Click Rollback**!


---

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


---


