---
"@gabroberge/eslint-plugin-angular": minor
---

Add `prefer-exhaustive-template-switch`, which reports a `@switch` over a finite set of values, such as a union of literals, an enum, a boolean, with `null` and `undefined` where the type has them, that has no `@case` for each of them and no `@default` for the rest. The cases are checked against the type of the expression as Angular's type-checking of the template gives it, so a signal read as `@switch (status())` is covered, where `@default never;` is not.

The rule errors by default and has no option. Like `strict-boolean-template-expressions`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
