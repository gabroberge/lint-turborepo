---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unnecessary-template-condition`, the template counterpart of typescript-eslint's `no-unnecessary-condition`. It reports a condition of a component template whose type is always truthy or always falsy, a `?.` or a `??` on a value that is never `null` or `undefined`, a `??` on a value that always is, and an `===`, `!==`, `==` or `!=` whose result follows from the types of its operands: a null check of a value never nullish, two values of the same single literal type, or a read compared with itself. Types come from Angular's type-checking of the template, narrowed as the template narrows them.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`. The condition collection of `strict-boolean-template-expressions` is now shared with it, with no change to what that rule reports.
