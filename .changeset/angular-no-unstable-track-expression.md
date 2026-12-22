---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unstable-track-expression`. It reports the `track` expression of a `@for` whose value is an object literal, an array literal or an arrow function, which `@for` never matches to a previous key so that every row is recreated on each change, and one that is a function, a method or a signal that is not called, which gives every item the same key. The first is decided from the syntax, through parentheses, ternaries, `&&`, `||` and `??`; the second from the type Angular gives the expression.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
