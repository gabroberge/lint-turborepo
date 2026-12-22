---
"@gabroberge/eslint-plugin-angular": minor
---

Add `strict-boolean-template-expressions`, the template counterpart of typescript-eslint's `strict-boolean-expressions`. It reports a condition of a component template whose type is false for several kinds of values, such as `number | undefined`, is always truthy, such as an object or a signal that is not called, or is always nullish. Conditions are the expressions of `@if`, `@else if`, `@defer (when …)` and `NgIf`, the test of a ternary, the operand of `!` and the operands of `&&` and `||`, typed by Angular's type-checking of the template.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
