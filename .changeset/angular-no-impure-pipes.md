---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-impure-pipes`, which reports an impure pipe in a component template. Whether a pipe is impure is read from its Angular metadata, not from its name: the `pure` flag of its `@Pipe` decorator for a pipe of the project, and of its compiled definition for a pipe of a dependency, such as `json`, `keyvalue` and `slice` of `@angular/common`.

The `AsyncPipe` of `@angular/common` is not reported: it is left to `no-async-pipe`. It is identified by the class Angular resolves the name to, so an impure pipe of the application named `async` is reported.

The rule errors by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
