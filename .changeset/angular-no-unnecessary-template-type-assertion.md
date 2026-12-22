---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unnecessary-template-type-assertion`, the template counterpart of typescript-eslint's `no-unnecessary-type-assertion`. It reports a `!` in a component template on a value that is never `null` or `undefined` where the template writes it, typed by Angular's type-checking of the template: a signal of a non-nullable type, a property that an `@if` narrows, the alias of an `@if`. A signal read is not narrowed by an `@if`, so its `!` is kept.

The rule errors by default, has no option and fixes by removing the `!`, except when the assertion is unnecessary for only some of the components sharing a template file. It compiles the project with Angular's compiler, lints inline templates, host bindings and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
