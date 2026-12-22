---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-async-pipe`, which recommends a signal, such as one made with `toSignal()`, over the `async` pipe in a component template. The pipe is the `AsyncPipe` of `@angular/common`, identified by the class Angular resolves the name to: a pipe of the application named `async` is not reported. The rule has no fix, since replacing the pipe changes when the subscription starts and ends.

The rule warns by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
