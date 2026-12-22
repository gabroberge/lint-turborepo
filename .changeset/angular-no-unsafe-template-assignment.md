---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unsafe-template-assignment`, the template counterpart of typescript-eslint's `no-unsafe-assignment`. It reports an expression Angular types `any` that a template binds to an input of a component or a directive, a signal input, `model()`, a two-way binding or a structural directive input included, when the type the input accepts is neither `any` nor `unknown`. DOM property, attribute, class and style bindings, `@let`, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.
