# @gabroberge/eslint-plugin-angular

## 0.5.2

### Patch Changes

- [#92](https://github.com/gabroberge/lint-turborepo/pull/92) [`fab591c`](https://github.com/gabroberge/lint-turborepo/commit/fab591c35af127aabc8909a005de1056a58e65f4) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-shadowed-template-members` no longer reports a `#ref` named like the `viewChild()` or `viewChild.required()` field that queries it by name, as `<dialog #dialog>` with `dialog = viewChild("dialog")`. The reference must be the only one of its name in the template and outside a `@for`, and the query must have no options. Plural, content and decorated queries are still reported.

## 0.5.1

### Patch Changes

- Publish the locale-independent ordering of the directive names `angular/no-missing-directive-imports` lists, which 0.5.0 announced but did not contain.
- Updated dependencies []:
    - @gabroberge/oxlint-estree@0.4.1

## 0.5.0

### Minor Changes

- [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` now gets its types from Angular's own compiler, `@angular/compiler-cli`, instead of resolving template expressions itself. It needs Angular 22, and `@angular/compiler-cli` and `typescript` are new peer dependencies. Typed linting is no longer needed, and `@typescript-eslint/parser` is no longer a peer dependency.

    - A template file is linted for its component wherever that component is, so a template in another directory is reported in the HTML file and no longer on `templateUrl`. The `methodCallInTemplateFile` message is gone.
    - A template file shared by several components is typed for each of them. A call that is a method for only some of them is reported with the new `methodCallInComponents` message, which names them.
    - More of the template is typed, as Angular types it: the alias of `*ngIf="… as x"`, and the items of a `@for` collection that is not an array, such as a `Set`.
    - A call in an inline template with an escape sequence is reported at its position, not on the whole template.
    - A binding to a directive that the component does not import is no longer checked, and a call in a template that Angular recovers from a syntax error is now reported.
    - A method of the component that returns a Signal Forms `FieldState` is now reported: only a field itself reads state. Signals and fields are recognised by what `@angular/core` and `@angular/forms` declare, not by the name of their type.
    - A component whose decorator has an error, as while it is being edited, is still checked.
    - A `tsconfig` file that cannot be used stops the lint with an error, and a change to a `tsconfig` file is picked up without restarting ESLint.
    - The rule runs under Oxlint for inline templates and host bindings.

- [`198be7d`](https://github.com/gabroberge/lint-turborepo/commit/198be7d5cb54f53fcc47b55773343de8d456799b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-async-pipe`, which recommends a signal, such as one made with `toSignal()`, over the `async` pipe in a component template. The pipe is the `AsyncPipe` of `@angular/common`, identified by the class Angular resolves the name to: a pipe of the application named `async` is not reported. The rule has no fix, since replacing the pipe changes when the subscription starts and ends.

    The rule warns by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`dbb84a1`](https://github.com/gabroberge/lint-turborepo/commit/dbb84a1d2968fc640f17f2c252f25ed72504da69) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-deprecated-template-api`, which reports a deprecated API used in a component template: a member read by an expression, a component, a directive, an input, an output or a pipe. What a name resolves to comes from Angular's compiler, and its deprecation from the `@deprecated` tag of its TypeScript declaration, in the project or in a dependency. The message names the API and quotes the tag.

    The rule errors by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`f99080a`](https://github.com/gabroberge/lint-turborepo/commit/f99080a3836394533ef03eca59903980be8ff66e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-impure-pipes`, which reports an impure pipe in a component template. Whether a pipe is impure is read from its Angular metadata, not from its name: the `pure` flag of its `@Pipe` decorator for a pipe of the project, and of its compiled definition for a pipe of a dependency, such as `json`, `keyvalue` and `slice` of `@angular/common`.

    The `AsyncPipe` of `@angular/common` is not reported: it is left to `no-async-pipe`. It is identified by the class Angular resolves the name to, so an impure pipe of the application named `async` is reported.

    The rule errors by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`cef27fc`](https://github.com/gabroberge/lint-turborepo/commit/cef27fc5b56976d190097f32ead1d7e96babf291) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-missing-directive-imports`. It reports a static attribute of a component template that the selector of a directive or a component matches, while the component does not import it, as `<a routerLink="/orders">` in a component that does not import `RouterLink`: Angular compiles it without a diagnostic and the directive never runs. The candidates are the directives that Angular's program knows and that a component can import. A match must go through an attribute that is not standard HTML, so `<form>` and `<input required>` are not reported, and the forms Angular already reports (unknown elements, property bindings, structural directives) are left to it.

    The rule warns by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`12e0707`](https://github.com/gabroberge/lint-turborepo/commit/12e0707d16bbc2ee1b9dffffb85d233224f14423) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-non-reactive-template-reads`, an opinionated rule that reports a template read of a mutable property that is not a signal, such as `{{ count }}` for a `count = 0` field or `{{ state.loading }}` for a mutable property of a `readonly` object. Signals, Signal Forms fields and functions, data derived from a call or a pipe, `readonly` and `as const` constants, names the template declares, inputs of the component and event handlers are not reported.

    The rule warns by default. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`996aa0f`](https://github.com/gabroberge/lint-turborepo/commit/996aa0f25a1532032813f21985a2931aa4e9cd6e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-shadowed-template-members`, a rule that reports a name a template declares and that hides a member of the component or a variable of an enclosing template scope, as `<input #title />` next to `{{ title }}` or an `@for` item nested in an item of the same name. The declarations are `@let`, `@for` items and aliases, `@if` and `*ngIf` aliases, `<ng-template>` and structural directive variables, `#ref` references and arrow function parameters. An alias or `@let` whose value is the member it is named after, as `@if (user(); as user)`, is not reported.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`3946eb8`](https://github.com/gabroberge/lint-turborepo/commit/3946eb8a5cfc72905bc94f6afff6c0ea96a484d2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-signal-writes-in-rendering-context`, a rule that reports a signal write that happens while Angular renders a template or the host bindings of a component, which throws NG0600 at run time. It reports a call of `set` or `update` on a writable signal in a rendering expression, such as `{{ counter.set(1) }}`, and the read of a getter or the call of a method of the component whose body makes such a call. Event handlers, two-way bindings, nested functions such as `effect` or `untracked` callbacks and async methods are not reported.

    The rule is typed like `no-template-method-calls`: it lints inline templates, host bindings and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`11c436c`](https://github.com/gabroberge/lint-turborepo/commit/11c436c63c9341cec7002953a769789b3c8726aa) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unnecessary-template-condition`, the template counterpart of typescript-eslint's `no-unnecessary-condition`. It reports a condition of a component template whose type is always truthy or always falsy, a `?.` or a `??` on a value that is never `null` or `undefined`, a `??` on a value that always is, and an `===`, `!==`, `==` or `!=` whose result follows from the types of its operands: a null check of a value never nullish, two values of the same single literal type, or a read compared with itself. Types come from Angular's type-checking of the template, narrowed as the template narrows them.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`. The condition collection of `strict-boolean-template-expressions` is now shared with it, with no change to what that rule reports.

- [`4f31265`](https://github.com/gabroberge/lint-turborepo/commit/4f312653d15c93011e6bee0ea74b1c96d4819709) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unnecessary-template-type-assertion`, the template counterpart of typescript-eslint's `no-unnecessary-type-assertion`. It reports a `!` in a component template on a value that is never `null` or `undefined` where the template writes it, typed by Angular's type-checking of the template: a signal of a non-nullable type, a property that an `@if` narrows, the alias of an `@if`. A signal read is not narrowed by an `@if`, so its `!` is kept.

    The rule errors by default, has no option and fixes by removing the `!`, except when the assertion is unnecessary for only some of the components sharing a template file. It compiles the project with Angular's compiler, lints inline templates, host bindings and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unsafe-template-argument`, the template counterpart of typescript-eslint's `no-unsafe-argument`. It reports an argument Angular types `any` that a template gives to a parameter that is neither `any` nor `unknown`: the arguments of a call, in rendering expressions, event handlers and host bindings, and the value and arguments of a pipe, against the signature Angular's type-checking resolves them to. A callee typed `any`, spread arguments, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.

- [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unsafe-template-assignment`, the template counterpart of typescript-eslint's `no-unsafe-assignment`. It reports an expression Angular types `any` that a template binds to an input of a component or a directive, a signal input, `model()`, a two-way binding or a structural directive input included, when the type the input accepts is neither `any` nor `unknown`. DOM property, attribute, class and style bindings, `@let`, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.

- [`1bfec5d`](https://github.com/gabroberge/lint-turborepo/commit/1bfec5de6691f57ea4bc582d086e731d9d09c967) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unsafe-template-call`, the template counterpart of typescript-eslint's `no-unsafe-call`. It reports a call, a safe call or a tagged template literal whose callee Angular types `any`, in rendering expressions, event handlers and host bindings, on the callee. `Function`, `unknown`, a name Angular could not resolve and what `$any()` opts out are not reported. The rule is in `configs.templates`.

- [`d52eaac`](https://github.com/gabroberge/lint-turborepo/commit/d52eaac3c4346b82f4e74a5e4b77b2c3a2f7ffe2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unsafe-template-member-access`, the template counterpart of typescript-eslint's `no-unsafe-member-access`. It reports a property read, a safe read or a keyed read whose receiver Angular types `any`, in rendering expressions, event handlers and host bindings, and only the first member of a chain. A name Angular could not resolve, `unknown` and what `$any()` opts out are not reported. The rule is in `configs.templates`.

- [`fb9c492`](https://github.com/gabroberge/lint-turborepo/commit/fb9c4927762c45143d8054b3822e51d50eb52b70) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unstable-track-expression`. It reports the `track` expression of a `@for` whose value is an object literal, an array literal or an arrow function, which `@for` never matches to a previous key so that every row is recreated on each change, and one that is a function, a method or a signal that is not called, which gives every item the same key. The first is decided from the syntax, through parentheses, ternaries, `&&`, `||` and `??`; the second from the type Angular gives the expression.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`ab0a5b5`](https://github.com/gabroberge/lint-turborepo/commit/ab0a5b56bb3a21e40a03e5d879ad4f862eaa649a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unused-component-members`, which reports a `private` or `protected` member of a component that neither its class, its whole template, inline or in a template file, nor its host bindings use. TypeScript's `noUnusedLocals` does not see the template: it reports a `private` member that only the template reads and never reports a `protected` one. A class that is abstract or extended, that reads `this[key]`, or whose template Angular could not read in full is skipped. Inputs, outputs, models, queries, decorated and `static` members, overrides and implementations of a base type, lifecycle hooks and fields that keep an effect, a render hook or a subscription are not reported.

    The rule errors by default and has no option and no fix. It compiles the project with Angular's compiler like the other typed rules, lints the component's TypeScript file only, and is in `configs.all` but not in `configs.recommended` or `configs.templates`.

    The template context tells whether Angular parsed the whole template of the component.

- [`5a3362e`](https://github.com/gabroberge/lint-turborepo/commit/5a3362e53f3aad92f78eeb258586b54edbb93356) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-unwrapped-template-async-values`, a rule that reports an `Observable` or a `Promise` that a template uses where its value is meant: in an interpolation or a template literal, as a condition (unless its type is nullable), in a property, attribute, class or style binding of an element, and as an operand of an arithmetic or comparison operator. The type decides, not the name: a value with a callable `subscribe` or `then` member, a signal read included. Pipe inputs and arguments, call arguments, `@let`, event handlers and inputs of directives and components are not reported.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`1d0b8aa`](https://github.com/gabroberge/lint-turborepo/commit/1d0b8aa4a84962ee8b728e34cde3058f9769f2a6) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `prefer-exhaustive-template-switch`, which reports a `@switch` over a finite set of values, such as a union of literals, an enum, a boolean, with `null` and `undefined` where the type has them, that has no `@case` for each of them and no `@default` for the rest. The cases are checked against the type of the expression as Angular's type-checking of the template gives it, so a signal read as `@switch (status())` is covered, where `@default never;` is not.

    The rule errors by default and has no option. Like `strict-boolean-template-expressions`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`28b6377`](https://github.com/gabroberge/lint-turborepo/commit/28b63778aa668a7dcc33aab41c19b88d0017c12c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `prefer-protected-template-members`, which reports a public member of a component that the component's template or host bindings use and that nothing outside the class uses, as the Angular style guide asks for `protected` there. The template is the whole template, inline or in a template file. Inputs, outputs, models, queries, decorated and `static` members, members that override or implement a base type, and members that a property access in another file or class of the program resolves to are not reported.

    The rule errors by default and has no option and no fix. It compiles the project with Angular's compiler like the other typed rules, lints the component's TypeScript file only, and is in `configs.all` but not in `configs.recommended` or `configs.templates`.

    The template context gives the component's class declaration, the members its whole template and host bindings reference, whether a member is an input, an output or a query, and the TypeScript files of the project.

- [`0f4c891`](https://github.com/gabroberge/lint-turborepo/commit/0f4c8914f5a2deacf4a0879216a442a3fb2c96a0) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `restrict-template-interpolation`, the template counterpart of typescript-eslint's `restrict-template-expressions` and `no-base-to-string`. It reports a text or attribute interpolation, or a substitution of a template literal, whose value converts to a string that is not useful text: an object without a `toString` of its own, which renders `[object Object]`, or a function, which renders its source code. A template literal also reports a value that may be `null` or `undefined`. Types come from Angular's type-checking of the template.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`27b2f02`](https://github.com/gabroberge/lint-turborepo/commit/27b2f02addac8b58dda9122a6108cc0c4ded4d3c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `restrict-template-plus-operands`, the template counterpart of typescript-eslint's `restrict-plus-operands`. It reports an operand of a `+` in a template or an event handler whose addition or concatenation is ambiguous though TypeScript accepts it: an operand typed `any`, and, in a concatenation with a string, an operand that may be `null` or `undefined`, an object without a `toString` of its own, or a function such as a signal that is not called. Types come from Angular's type-checking of the template, and `$any()` opts an operand out.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

- [`aa57120`](https://github.com/gabroberge/lint-turborepo/commit/aa5712044fdf7b2320b081c6c83fdd35eef055e5) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `strict-boolean-template-expressions`, the template counterpart of typescript-eslint's `strict-boolean-expressions`. It reports a condition of a component template whose type is false for several kinds of values, such as `number | undefined`, is always truthy, such as an object or a signal that is not called, or is always nullish. Conditions are the expressions of `@if`, `@else if`, `@defer (when …)` and `NgIf`, the test of a ternary, the operand of `!` and the operands of `&&` and `||`, typed by Angular's type-checking of the template.

    The rule errors by default and has no option. Like `no-template-method-calls`, it compiles the project with Angular's compiler, lints inline templates and template files, and is in `configs.all` and `configs.templates` but not in `configs.recommended`.

### Patch Changes

- [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d) Thanks [@gabroberge](https://github.com/gabroberge)! - Give the template context `acceptedTypeOf`, the type that the input a binding sets accepts.

- [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090) Thanks [@gabroberge](https://github.com/gabroberge)! - Give the template context `callSignaturesOf`, the signature that a call or a pipe expression is resolved to.

- [`152d65f`](https://github.com/gabroberge/lint-turborepo/commit/152d65fbe9a94b4d597c9bda08f81eaeb5ab2657) Thanks [@gabroberge](https://github.com/gabroberge)! - Share how the typed template rules report a finding of the components of a template. No rule changes what it reports.

- [`c2e13a9`](https://github.com/gabroberge/lint-turborepo/commit/c2e13a930baefb5909780cbb8c2672cefa678ed1) Thanks [@gabroberge](https://github.com/gabroberge)! - The typed rules now manage their projects with `@gabroberge/typescript-workspace`, a new dependency. Nothing changes in what they report.

- [#89](https://github.com/gabroberge/lint-turborepo/pull/89) [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac) Thanks [@gabroberge](https://github.com/gabroberge)! - `vitest/ordered-dto-test-groups` sorts property describes in English collation, so its reports and its fix no longer depend on the locale of the machine.

    `angular/no-missing-directive-imports` lists directive names in English collation, whatever the locale of the machine.

- Updated dependencies [[`fb6d060`](https://github.com/gabroberge/lint-turborepo/commit/fb6d0603d4e14e122d01afa90122a6d83de337c9), [`d498646`](https://github.com/gabroberge/lint-turborepo/commit/d498646fa741153eb84076b8a8cbf7b6a441c368), [`428ab12`](https://github.com/gabroberge/lint-turborepo/commit/428ab120ff0a3bc61ba109d6e32f16b68200d0a1), [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac), [`a9172b6`](https://github.com/gabroberge/lint-turborepo/commit/a9172b60b983d8883f9c39e56a9b4ac27ba7b10c), [`b2c3e44`](https://github.com/gabroberge/lint-turborepo/commit/b2c3e44bb478813a9550088522d887ac2bfd113c), [`a26a8d7`](https://github.com/gabroberge/lint-turborepo/commit/a26a8d7bd31dbf713839a168270770fce8a12b02), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`809aee2`](https://github.com/gabroberge/lint-turborepo/commit/809aee24b8cf6cce6188cadebc1f584f628b3cd2), [`e097c15`](https://github.com/gabroberge/lint-turborepo/commit/e097c150156ba7bc3cc24afca85cd935dafa2ac2), [`798318a`](https://github.com/gabroberge/lint-turborepo/commit/798318a464f757f5bf27539fcb5fcbcfafffa68e), [`c9f0b47`](https://github.com/gabroberge/lint-turborepo/commit/c9f0b47f2ce1f1f3bb774901a325f04cde076e9b), [`7f3ccf4`](https://github.com/gabroberge/lint-turborepo/commit/7f3ccf4350a2c8b0a02e2f3433ed6d91230136d7), [`5d4d08b`](https://github.com/gabroberge/lint-turborepo/commit/5d4d08b3bcc335b2dd7d4639e52dd5ca435d7239), [`bb38bd6`](https://github.com/gabroberge/lint-turborepo/commit/bb38bd6299137c441b237822d581832790fa8448), [`5a3362e`](https://github.com/gabroberge/lint-turborepo/commit/5a3362e53f3aad92f78eeb258586b54edbb93356), [`b13bd36`](https://github.com/gabroberge/lint-turborepo/commit/b13bd368db7899b270bbe21983ef8c10472a5579), [`ab0a5b5`](https://github.com/gabroberge/lint-turborepo/commit/ab0a5b56bb3a21e40a03e5d879ad4f862eaa649a), [`28b6377`](https://github.com/gabroberge/lint-turborepo/commit/28b63778aa668a7dcc33aab41c19b88d0017c12c), [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`dbb84a1`](https://github.com/gabroberge/lint-turborepo/commit/dbb84a1d2968fc640f17f2c252f25ed72504da69), [`dca3f4d`](https://github.com/gabroberge/lint-turborepo/commit/dca3f4d93a05098413b3bb0cac352447e14e57d7), [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f), [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d), [`d52eaac`](https://github.com/gabroberge/lint-turborepo/commit/d52eaac3c4346b82f4e74a5e4b77b2c3a2f7ffe2), [`4f31265`](https://github.com/gabroberge/lint-turborepo/commit/4f312653d15c93011e6bee0ea74b1c96d4819709), [`11c436c`](https://github.com/gabroberge/lint-turborepo/commit/11c436c63c9341cec7002953a769789b3c8726aa), [`12e0707`](https://github.com/gabroberge/lint-turborepo/commit/12e0707d16bbc2ee1b9dffffb85d233224f14423), [`1f0c7b7`](https://github.com/gabroberge/lint-turborepo/commit/1f0c7b729f089dd4c0384dc8a33e9db20346f75a), [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090), [`0f4c891`](https://github.com/gabroberge/lint-turborepo/commit/0f4c8914f5a2deacf4a0879216a442a3fb2c96a0), [`aa57120`](https://github.com/gabroberge/lint-turborepo/commit/aa5712044fdf7b2320b081c6c83fdd35eef055e5), [`1d0b8aa`](https://github.com/gabroberge/lint-turborepo/commit/1d0b8aa4a84962ee8b728e34cde3058f9769f2a6), [`dad8128`](https://github.com/gabroberge/lint-turborepo/commit/dad8128e8e9b910d8c16f479b42a6879fb149b6f), [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53), [`ab4da99`](https://github.com/gabroberge/lint-turborepo/commit/ab4da9919e28c881652a14dff9171d53e99afb70), [`188c2ba`](https://github.com/gabroberge/lint-turborepo/commit/188c2ba1dffca0625d20b6d48122fdc10d7b1629), [`c2e13a9`](https://github.com/gabroberge/lint-turborepo/commit/c2e13a930baefb5909780cbb8c2672cefa678ed1)]:
    - @gabroberge/oxlint-estree@0.4.0
    - @gabroberge/typescript-ast@1.0.0
    - @gabroberge/typescript-workspace@0.1.0

## 0.4.1

### Patch Changes

- [`2e6e852`](https://github.com/gabroberge/lint-turborepo/commit/2e6e852c37c19b8b0a495c781269066d81f4cbb1) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` no longer leaves a component file without its type information when ESLint lints its template file first in a single run, such as `CI=true` or `npx eslint`. Other typed rules could crash on that component file or see unresolved imports.

## 0.4.0

### Minor Changes

- [`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` now lints `.html` template files and reports each method call where the HTML writes it, with the same typing as before. A `templateUrl` file next to its component is no longer checked from the component: lint `**/*.html` with a template parser and the new `configs.templates`. A template file in another directory is still reported on `templateUrl`. `@typescript-eslint/parser` is a new optional peer dependency, used to type the components of a template file.

### Patch Changes

- [`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596) Thanks [@gabroberge](https://github.com/gabroberge)! - `no-template-method-calls` now gives the right callee and position for a call in an interpolation that follows a line break or indentation in the template.
- Updated dependencies [[`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596)]:
    - @gabroberge/oxlint-plugin@0.2.0

## 0.3.0

### Minor Changes

- [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `no-template-method-calls`, which reports method calls in component templates and allows signal reads. It needs typed linting with ESLint and typescript-eslint.

- [`a8c8275`](https://github.com/gabroberge/lint-turborepo/commit/a8c8275d06896b41ba985aab6ba58c76e8f60708) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-computeds`: sort the fields initialized with `computed()` by name, within groups of consecutive fields with the same modifiers.

- [`43794c3`](https://github.com/gabroberge/lint-turborepo/commit/43794c3d00479d6393bf3df7a1d16ae10310fbf4) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-injections`: sort the properties initialized with `inject()` by name, within groups of consecutive fields with the same modifiers. The `functionNames` option sets the injection functions.

- [`5554c5b`](https://github.com/gabroberge/lint-turborepo/commit/5554c5ba9d35d4559cde0768b124b337c0f7c376) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-inputs`: sort the fields initialized with `input()`, `model()`, `input.required()` or `model.required()` by name, within groups of consecutive fields with the same modifiers.

- [`3cea631`](https://github.com/gabroberge/lint-turborepo/commit/3cea631434e8888521cfe3f2b1108afbf28e951e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-linked-signals`: sort the fields initialized with `linkedSignal()` by name, within groups of consecutive fields with the same modifiers.

- [`c91552f`](https://github.com/gabroberge/lint-turborepo/commit/c91552fec46d25d1fcc23c26be0360bbaef2ee76) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-outputs`: sort the fields initialized with `output()` or `outputFromObservable()` by name, within groups of consecutive fields with the same modifiers.

- [`02bd956`](https://github.com/gabroberge/lint-turborepo/commit/02bd95633ff269c7a9c116fbacfea8cae93494c2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-queries`: sort the fields initialized with `viewChild()`, `viewChildren()`, `contentChild()`, `contentChildren()` or their `required` forms by name, within groups of consecutive fields with the same modifiers.

- [`7dbf8a9`](https://github.com/gabroberge/lint-turborepo/commit/7dbf8a90f1ae1419966da915b1682e366eda992b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/ordered-signals`: sort the fields initialized with `signal()` by name, within groups of consecutive fields with the same modifiers, splitting a group with blank lines where an initial value needs another signal of the group first.

### Patch Changes

- Updated dependencies [[`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826)]:
    - @gabroberge/oxlint-estree@0.3.0

## 0.2.0

### Minor Changes

- [`74c86d8`](https://github.com/gabroberge/lint-turborepo/commit/74c86d807ee68ecd48b1c91b3c78432d205c7ea8) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `angular/sort-metadata-arrays`: sort the metadata arrays of `@NgModule`, `@Component` and `@Directive`, including the names in `inputs` and `outputs`. Arrays whose order can change behavior, such as `providers`, are sorted only with the `sortOrderSensitive` option.

### Patch Changes

- Updated dependencies [[`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`080e760`](https://github.com/gabroberge/lint-turborepo/commit/080e7600a2cd3af57a240530d8cabd425e9413e4), [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`ddc518e`](https://github.com/gabroberge/lint-turborepo/commit/ddc518ec269d9285c04c73d9a8c03571796ae09c), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`b39c344`](https://github.com/gabroberge/lint-turborepo/commit/b39c344b2a02754eb2642ee0b5cff509ab3d4000), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`dc764b4`](https://github.com/gabroberge/lint-turborepo/commit/dc764b479703d9e900576f07f3695660fb163f0c), [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530)]:
    - @gabroberge/oxlint-estree@0.2.0

## 0.1.1

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the Angular plugin.
- Updated dependencies [[`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae), [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2

## 0.1.0

### Minor Changes

- [`3268dc1`](https://github.com/gabroberge/lint-turborepo/commit/3268dc136a371f56d94951356353d7c6b09df2ab) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial Angular lint rules.

    - `prefer-immutable-resource` — require `readonly` on `resource` / `rxResource` fields and `ResourceRef` annotations
    - `prefer-protected-outputs` — require `protected` on `output()` fields and `OutputEmitterRef` annotations
