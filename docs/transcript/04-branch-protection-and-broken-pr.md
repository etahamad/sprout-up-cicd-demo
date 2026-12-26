# Chapter 4 — Branch Protection & Breaking a Test on Purpose (`00:42 – 00:54`)

**Duration**: ~12 minutes  
**Goal**: Turn on `Protect main` and watch a real red PR block the **Merge** button, read the Vitest error log, fix it, and merge cleanly — *while CI is still easy to read!*  
**Assets**: GitHub Settings (Rulesets) + VS Code (`tests/validation.test.ts`) + Pull Requests tab

---

## [00:42 – 00:46] Locking `main` With Branch Protection

`[SCREEN: Browser — GitHub Settings -> Rules -> Rulesets -> Protect main]`

الـ CI من غير **Branch Protection** زي إشارة مرور من غير مخالفة! لو المبرمج شاف علامة `✗` حمراء وبرضه قدر يدوس **Merge** على `main`، يبقى معملناش حماية.

إحنا فعّلنا Ruleset اسمها **`Protect main`** (`Active`) على الـ default branch (`main`):
- **Require a pull request before merging** *(خلينا Required approvals على `0` عشان التسجيل الفردي؛ في الشركات بتكون `1` أو `2`!)*
- **Require status checks to pass** → اخترنا الـ checks بتاعت `ci.yml` وفعّلنا **Require branches to be up to date before merging**.
- **Block force pushes** + **Restrict deletions**.

*(ملاحظة مهمة: لازم الـ workflow تشتغل مرة واحدة الأول عشان أسماء الـ checks تظهرلك في البحث!)*

---

## [00:46 – 00:51] Live Demo — Breaking One Test on Purpose!

`[SCREEN: VS Code Terminal & tests/validation.test.ts]`

دلوقتي أمتع لحظة في الجزء الأول: **هنبوظ test بإيدينا** عشان نشوف الـ CI بتمسكنا إزاي!

`[COMMAND]`
```bash
git checkout -b feat/broken-test
```

نفتح `tests/validation.test.ts`، وفي أول test بتاع `slugifyTitle` نغيّر النتيجة المتوقعة لـ **`'ci-cd-WRONG'`**.

`[COMMAND]`
```bash
git add tests/validation.test.ts
git commit -m "test: intentionally break slugify assertion for CI demo"
git push -u origin feat/broken-test
```

`[SCREEN: Browser — GitHub -> Pull Requests -> Create pull request]`

نفتح PR رايحة على `main` *(خد بالك من الـ checklist اللي ظهرت لوحدها — جاية من `.github/pull_request_template.md`!)* وندوس **Create pull request**.

`[PAUSE: 10s — wait for red X to appear and Merge button to lock]`

**بص قدامك!**
- علامة `✗` حمراء!
- وزرار **Merge pull request** **مقفول تماماً!**

*(إزاي تقرأ الـ error log زي مهندس شاطر؟ متعملش scroll عشوائي!)*
اضغط **Details** جنب الفشل ← افتح أول خطوة حمراء ← **Vitest** بيقولك بالحرف:
- `Expected: "ci-cd-WRONG"`
- `Received: "ci-cd-with-github-actions"`
- في `tests/validation.test.ts:6`.

---

## [00:51 – 00:54] Fixing & Merging Safely

`[SCREEN: VS Code — restore tests/validation.test.ts]`

نرجع السطر 6 لـ `'ci-cd-with-github-actions'` ونعمل push على **نفس الـ branch** (مش بنقفل الـ PR!):

`[COMMAND]`
```bash
git add tests/validation.test.ts
git commit -m "fix: restore expected slugifyTitle assertion"
git push
```

`[PAUSE: 10s — watch checks turn green and Merge unlock]`

كل حاجة قلبت **أخضر** وزرار **Squash and merge** فتح! ندمج ← نمسح الـ branch ← نرجع على `main`:

`[COMMAND]`
```bash
git checkout main
git pull
```

**دلوقتي إنت شوفت الـ CI الحقيقية بتحميك بإيدك!**
في Chapter 5 بقى، هنسأل سؤال طبيعي جداً: *"إيه اللي هيضايقنا لما 10 مبرمجين يشتغلوا على الـ CI البسيطة دي كل يوم؟"* — ونصلح كل مشكلة **بميزة واحدة صغيرة في المرة!**
