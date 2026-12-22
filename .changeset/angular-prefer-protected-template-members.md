---
"@gabroberge/eslint-plugin-angular": minor
---

Add `prefer-protected-template-members`, which reports a public member of a component that the component's template or host bindings use and that nothing outside the class uses, as the Angular style guide asks for `protected` there. The template is the whole template, inline or in a template file. Inputs, outputs, models, queries, decorated and `static` members, members that override or implement a base type, and members that a property access in another file or class of the program resolves to are not reported.

The rule errors by default and has no option and no fix. It compiles the project with Angular's compiler like the other typed rules, lints the component's TypeScript file only, and is in `configs.all` but not in `configs.recommended` or `configs.templates`.

The template context gives the component's class declaration, the members its whole template and host bindings reference, whether a member is an input, an output or a query, and the TypeScript files of the project.
