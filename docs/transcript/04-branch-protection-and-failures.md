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
