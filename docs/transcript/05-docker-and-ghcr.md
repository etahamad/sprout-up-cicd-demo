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
