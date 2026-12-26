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
