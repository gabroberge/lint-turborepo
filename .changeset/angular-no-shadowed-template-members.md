---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-shadowed-template-members`, a rule that reports a name a template declares and that hides a member of the component or a variable of an enclosing template scope, as `<input #title />` next to `{{ title }}` or an `@for` item nested in an item of the same name. The declarations are `@let`, `@for` items and aliases, `@if` and `*ngIf` aliases, `<ng-template>` and structural directive variables, `#ref` references and arrow function parameters. An alias or `@let` whose value is the member it is named after, as `@if (user(); as user)`, is not reported.

The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.
