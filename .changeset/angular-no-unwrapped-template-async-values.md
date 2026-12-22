---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unwrapped-template-async-values`, a rule that reports an `Observable` or a `Promise` that a template uses where its value is meant: in an interpolation or a template literal, as a condition (unless its type is nullable), in a property, attribute, class or style binding of an element, and as an operand of an arithmetic or comparison operator. The type decides, not the name: a value with a callable `subscribe` or `then` member, a signal read included. Pipe inputs and arguments, call arguments, `@let`, event handlers and inputs of directives and components are not reported.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
