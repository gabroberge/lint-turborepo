---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unsafe-template-member-access`, the template counterpart of typescript-eslint's `no-unsafe-member-access`. It reports a property read, a safe read or a keyed read whose receiver Angular types `any`, in rendering expressions, event handlers and host bindings, and only the first member of a chain. A name Angular could not resolve, `unknown` and what `$any()` opts out are not reported. The rule is in `configs.templates`.
