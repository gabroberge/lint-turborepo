---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-signal-writes-in-rendering-context`, a rule that reports a signal write that happens while Angular renders a template or the host bindings of a component, which throws NG0600 at run time. It reports a call of `set` or `update` on a writable signal in a rendering expression, such as `{{ counter.set(1) }}`, and the read of a getter or the call of a method of the component whose body makes such a call. Event handlers, two-way bindings, nested functions such as `effect` or `untracked` callbacks and async methods are not reported.

The rule is typed like `no-template-method-calls`: it lints inline templates, host bindings and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
