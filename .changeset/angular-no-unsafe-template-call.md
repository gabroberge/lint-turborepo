---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unsafe-template-call`, the template counterpart of typescript-eslint's `no-unsafe-call`. It reports a call, a safe call or a tagged template literal whose callee Angular types `any`, in rendering expressions, event handlers and host bindings, on the callee. `Function`, `unknown`, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.
