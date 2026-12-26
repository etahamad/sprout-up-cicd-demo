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
