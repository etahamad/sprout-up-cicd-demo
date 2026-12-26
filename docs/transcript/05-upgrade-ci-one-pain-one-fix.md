# Chapter 5 — Upgrade CI: One Pain → One Fix (`00:54 – 01:08`)

**Duration**: ~14 minutes  
**Goal**: Turn the simple 1-job CI (`02`) into our production CI (`ci.yml`) by solving **5 real pains one at a time** — zero overwhelm!  
**Assets**: `docs/slides.html` (Slide 9) + VS Code (`03-ci-caching-and-matrix.yml` → `.github/workflows/ci.yml`) + GitHub Actions tab

---

## [00:54 – 01:06] Solving 5 Real Pains, One Line at a Time

`[SCREEN: docs/slides.html — Slide 9: Caching, Parallel Jobs & Matrix Strategy]`

`[SCREEN: VS Code — compare 02-ci-lint-typecheck-test.yml side by side with .github/workflows/ci.yml]`

تخيل دلوقتي إن مشروعك كبر وبقى شغال عليه 10 مبرمجين. النسخة البسيطة (`02`) لسه شغالة تمام — **بس هتظهرلك 5 مضايقات.** تعالوا نحل واحدة واحدة!

### Pain #1: "كل مرة `npm ci` بينزل كل الـ packages من الإنترنت!"
**Fix (سطر واحد!):** **`cache: npm`** جوه `actions/setup-node@v7`:
```yaml
- uses: actions/setup-node@v7
  with:
    node-version: "22"
    cache: npm
```
GitHub بيحفظ `~/.npm` مربوطة بـ `package-lock.json`. أول run تبقى **cache miss**، وأي run بعدها تبقى **cache hit** وتخلص أسرع بكتير!

### Pain #2: "ليه نستنى `lint` يخلص عشان `test` يبدأ؟!"
**Fix:** نقسم الـ job الواحدة لـ **jobs مستقلة** (`lint-and-typecheck`, `test-matrix`) فتشتغل **parallel في نفس الوقت**!
ونخلي `build` تستناهم بكلمة **`needs:`**:
```yaml
  build:
    needs: [lint-and-typecheck, test-matrix]
```
كده `build` متشتغلش وتضيع وقت لو `lint` أو `test` فشل أصلاً!

### Pain #3: "زميلي شغال Node 20 والسيرفر Node 22!"
**Fix:** **`matrix:`**:
```yaml
    strategy:
      fail-fast: false
      matrix:
        node-version: ["20", "22"]
```
GitHub يشغّل نسختين في نفس الوقت — واحدة Node 20 وواحدة Node 22! وخلي **`fail-fast: false`** عشان لو واحدة فشلت، التانية تكمل وتشوف النتيجتين بدل ما تخبي عليك!

### Pain #4: "عملت 3 pushes ورا بعض وضيّعت دقايق في runs قديمة!"
**Fix:** **`concurrency:`**:
```yaml
concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```
أي push جديدة على نفس الـ PR تلغي الـ run القديمة وتسيب الأخيرة بس! *(وخلي بالك: لما نروح للـ **Deploy** في Chapter 8، هنعكسها ونخليها `false` عشان ممنوع نقطع deploy في النص!)*

### Pain #5: "عايز أنزل تقرير الـ coverage أو فولدر `dist/` بعد ما الـ runner يتمسح!"
**Fix:** **`actions/upload-artifact@v7`** مع `retention-days: 7`:
```yaml
- uses: actions/upload-artifact@v7
  if: matrix.node-version == '22'
  with:
    name: coverage-report-node-22
    path: coverage/
    retention-days: 7
```

*(وسطرين bonus في 30 ثانية: **`timeout-minutes: 5`** عشان job معلّقة متاكلش الرصيد 6 ساعات، و job اسمها **`dependency-audit`** بتشغل `npm audit --omit=dev --audit-level=high`!)*

---

## [01:06 – 01:08] Seeing the Real CI Graph Live!

`[SCREEN: Browser — GitHub Actions tab -> latest green CI run]`

شوفوا الجمال بعد ما فهمنا كل حتة لوحدها — **مبقتش مرعبة خالص، صح؟**
- `Lint & Typecheck` + `Test (Node 20)` + `Test (Node 22)` + `Dependency Audit` شغالين parallel جنب بعض!
- والأسهم متجمعة رايحة لـ **`Build TypeScript`**!
- وتحت في الصفحة **Artifacts** جاهزة للتحميل (`coverage-report-node-22` و `dist-bundle`).
- وكله خلص في حوالي **45 ثانية**!

دلوقتي الـ **CI** بقت 10/10. يلا نبدأ نص التاني من الكورس: **إزاي نجهز الـ app عشان يشتغل في أي مكان بـ Docker!**
