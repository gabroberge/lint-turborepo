---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-deprecated-template-api`, which reports a deprecated API used in a component template: a member read by an expression, a component, a directive, an input, an output or a pipe. What a name resolves to comes from Angular's compiler, and its deprecation from the `@deprecated` tag of its TypeScript declaration, in the project or in a dependency. The message names the API and quotes the tag.

The rule errors by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
