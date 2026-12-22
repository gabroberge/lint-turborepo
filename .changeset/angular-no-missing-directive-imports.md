---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-missing-directive-imports`. It reports a static attribute of a component template that the selector of a directive or a component matches, while the component does not import it, as `<a routerLink="/orders">` in a component that does not import `RouterLink`: Angular compiles it without a diagnostic and the directive never runs. The candidates are the directives that Angular's program knows and that a component can import. A match must go through an attribute that is not standard HTML, so `<form>` and `<input required>` are not reported, and the forms Angular already reports (unknown elements, property bindings, structural directives) are left to it.

The rule warns by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
