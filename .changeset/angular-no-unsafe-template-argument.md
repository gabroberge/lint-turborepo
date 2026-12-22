---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unsafe-template-argument`, the template counterpart of typescript-eslint's `no-unsafe-argument`. It reports an argument Angular types `any` that a template gives to a parameter that is neither `any` nor `unknown`: the arguments of a call, in rendering expressions, event handlers and host bindings, and the value and arguments of a pipe, against the signature Angular's type-checking resolves them to. A callee typed `any`, spread arguments, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.
