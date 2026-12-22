---
"@gabroberge/eslint-plugin-angular": minor
---

Add `restrict-template-interpolation`, the template counterpart of typescript-eslint's `restrict-template-expressions` and `no-base-to-string`. It reports a text or attribute interpolation, or a substitution of a template literal, whose value converts to a string that is not useful text: an object without a `toString` of its own, which renders `[object Object]`, or a function, which renders its source code. A template literal also reports a value that may be `null` or `undefined`. Types come from Angular's type-checking of the template.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
