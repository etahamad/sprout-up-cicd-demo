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
