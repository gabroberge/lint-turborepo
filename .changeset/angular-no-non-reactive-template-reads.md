---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-non-reactive-template-reads`, an opinionated rule that reports a template read of a mutable property that is not a signal, such as `{{ count }}` for a `count = 0` field or `{{ state.loading }}` for a mutable property of a `readonly` object. Signals, Signal Forms fields and functions, data derived from a call or a pipe, `readonly` and `as const` constants, names the template declares, inputs of the component and event handlers are not reported.

The rule warns by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
