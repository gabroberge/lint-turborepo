---
"@gabroberge/eslint-plugin-angular": minor
---

Add `restrict-template-plus-operands`, the template counterpart of typescript-eslint's `restrict-plus-operands`. It reports an operand of a `+` in a template or an event handler whose addition or concatenation is ambiguous though TypeScript accepts it: an operand typed `any`, and, in a concatenation with a string, an operand that may be `null` or `undefined`, an object without a `toString` of its own, or a function such as a signal that is not called. Types come from Angular's type-checking of the template, and `$any()` opts an operand out.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
