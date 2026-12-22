---
"@gabroberge/eslint-plugin-angular": minor
---

`no-template-method-calls` now gets its types from Angular's own compiler, `@angular/compiler-cli`, instead of resolving template expressions itself. It needs Angular 22, and `@angular/compiler-cli` and `typescript` are new peer dependencies. Typed linting is no longer needed, and `@typescript-eslint/parser` is no longer a peer dependency.

- A template file is linted for its component wherever that component is, so a template in another directory is reported in the HTML file and no longer on `templateUrl`. The `methodCallInTemplateFile` message is gone.
- A template file shared by several components is typed for each of them. A call that is a method for only some of them is reported with the new `methodCallInComponents` message, which names them.
- More of the template is typed, as Angular types it: the alias of `*ngIf="… as x"`, and the items of a `@for` collection that is not an array, such as a `Set`.
- A call in an inline template with an escape sequence is reported at its position, not on the whole template.
- A binding to a directive that the component does not import is no longer checked, and a call in a template that Angular recovers from a syntax error is now reported.
- A method of the component that returns a Signal Forms `FieldState` is now reported: only a field itself reads state. Signals and fields are recognised by what `@angular/core` and `@angular/forms` declare, not by the name of their type.
- A component whose decorator has an error, as while it is being edited, is still checked.
- A `tsconfig` file that cannot be used stops the lint with an error, and a change to a `tsconfig` file is picked up without restarting ESLint.
- The rule runs under Oxlint for inline templates and host bindings.
