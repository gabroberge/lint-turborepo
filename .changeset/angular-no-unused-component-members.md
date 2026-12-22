---
"@gabroberge/eslint-plugin-angular": minor
---

Add `no-unused-component-members`, which reports a `private` or `protected` member of a component that neither its class, its whole template, inline or in a template file, nor its host bindings use. TypeScript's `noUnusedLocals` does not see the template: it reports a `private` member that only the template reads and never reports a `protected` one. A class that is abstract or extended, that reads `this[key]`, or whose template Angular could not read in full is skipped. Inputs, outputs, models, queries, decorated and `static` members, overrides and implementations of a base type, lifecycle hooks and fields that keep an effect, a render hook or a subscription are not reported.

The rule errors by default and has no option and no fix. It compiles the project with Angular's compiler like the other typed rules, lints the component's TypeScript file only, and is in `configs.all` but not in `configs.recommended` or `configs.templates`.

The template context tells whether Angular parsed the whole template of the component.
