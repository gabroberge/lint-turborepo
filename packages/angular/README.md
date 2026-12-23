# @gabroberge/eslint-plugin-angular

Lint rules that keep Angular resources immutable, outputs protected, templates free of method calls, and computeds, injections, inputs, linked signals, outputs, queries, signals and metadata arrays sorted. The plugin registers as `angular`.

## Install

```bash
npm install -D @gabroberge/eslint-plugin-angular
```

## Usage

### ESLint flat config

```js
import angular from "@gabroberge/eslint-plugin-angular";

export default [angular.configs.recommended];
```

### Oxlint

```json
{
	"jsPlugins": ["@gabroberge/eslint-plugin-angular"],
	"rules": {
		"angular/ordered-computeds": "error",
		"angular/ordered-injections": "error",
		"angular/ordered-inputs": "error",
		"angular/ordered-linked-signals": "error",
		"angular/ordered-outputs": "error",
		"angular/ordered-queries": "error",
		"angular/ordered-signals": "error",
		"angular/prefer-immutable-resource": "error",
		"angular/prefer-protected-outputs": "error",
		"angular/sort-metadata-arrays": "error"
	}
}
```

## Configs

| Config                | What it enables                                           |
| --------------------- | --------------------------------------------------------- |
| `configs.recommended` | Rules marked recommended, at each rule's default severity |
| `configs.all`         | Every rule, at each rule's default severity               |
| `configs.templates`   | The rules that lint template files, for `**/*.html`       |

## Rules

| Rule                                             | Recommended | Fix | Default | What it reports                                                                                 |
| ------------------------------------------------ | ----------- | --- | ------- | ----------------------------------------------------------------------------------------------- |
| `angular/no-async-pipe`                          | no          | no  | warn    | The `async` pipe of `@angular/common` in a component template, where a signal would do          |
| `angular/no-deprecated-template-api`             | no          | no  | error   | A deprecated member, component, directive, pipe, input or output used in a template             |
| `angular/no-impure-pipes`                        | no          | no  | error   | An impure pipe in a component template, such as `json` or a pipe with `pure: false`             |
| `angular/no-missing-directive-imports`           | no          | no  | warn    | A template attribute that matches a directive the component does not import                     |
| `angular/no-non-reactive-template-reads`         | no          | no  | warn    | A template read of a mutable property that is not a signal                                      |
| `angular/no-shadowed-template-members`           | no          | no  | error   | A template declaration that hides a member of the component or a variable of an enclosing scope |
| `angular/no-signal-writes-in-rendering-context`  | no          | no  | error   | A signal write that happens while a template renders                                            |
| `angular/no-template-method-calls`               | no          | no  | error   | A method call in a component template's bound expressions; signal reads are allowed             |
| `angular/no-unnecessary-template-condition`      | no          | no  | error   | A template condition, `?.`, `??` or comparison whose outcome the types decide                   |
| `angular/no-unnecessary-template-type-assertion` | no          | yes | error   | A `!` in a template on a value that is never `null` or `undefined` there                        |
| `angular/no-unsafe-template-argument`            | no          | no  | error   | A template value typed `any` given to a typed parameter of a call or a pipe                     |
| `angular/no-unsafe-template-assignment`          | no          | no  | error   | A template value typed `any` bound to a typed input                                             |
| `angular/no-unsafe-template-call`                | no          | no  | error   | A call of a template value typed `any`                                                          |
| `angular/no-unsafe-template-member-access`       | no          | no  | error   | A member read from a template value typed `any`                                                 |
| `angular/no-unstable-track-expression`           | no          | no  | error   | A `@for` key that is a new object each time, or a function that is not called                   |
| `angular/no-unused-component-members`            | no          | no  | error   | A private or protected component member that its class, template and host bindings do not use   |
| `angular/no-unwrapped-template-async-values`     | no          | no  | error   | An observable or a promise that a template uses as a value without unwrapping it                |
| `angular/ordered-computeds`                      | yes         | yes | error   | A group of `computed()` fields that is not sorted by name                                       |
| `angular/ordered-injections`                     | yes         | yes | error   | A group of properties initialized with `inject()` that is not sorted by name                    |
| `angular/ordered-inputs`                         | yes         | yes | error   | A group of `input()` / `model()` fields that is not sorted by name                              |
| `angular/ordered-linked-signals`                 | yes         | yes | error   | A group of `linkedSignal()` fields that is not sorted by name                                   |
| `angular/ordered-outputs`                        | yes         | yes | error   | A group of `output()` / `outputFromObservable()` fields that is not sorted by name              |
| `angular/ordered-queries`                        | yes         | yes | error   | A group of `viewChild()` / `contentChildren()` and other query fields not sorted by name        |
| `angular/ordered-signals`                        | yes         | yes | error   | A group of `signal()` fields that is not sorted by name                                         |
| `angular/prefer-exhaustive-template-switch`      | no          | no  | error   | A template `@switch` over a finite set of values that misses one and has no `@default`          |
| `angular/prefer-immutable-resource`              | yes         | yes | error   | A `resource` / `rxResource` field, or a `ResourceRef` annotation, that is not `readonly`        |
| `angular/prefer-protected-outputs`               | yes         | yes | error   | An `output()` field, or an `OutputEmitterRef` annotation, that is not `protected`               |
| `angular/prefer-protected-template-members`      | no          | no  | error   | A public component member that only the component's template uses outside the class             |
| `angular/restrict-template-interpolation`        | no          | no  | error   | A template interpolation or template literal that converts an object or a function to text      |
| `angular/restrict-template-plus-operands`        | no          | no  | error   | A template `+` whose operands make an ambiguous addition or concatenation                       |
| `angular/sort-metadata-arrays`                   | yes         | yes | error   | A metadata array of `@NgModule`, `@Component` or `@Directive` that is not sorted                |
| `angular/strict-boolean-template-expressions`    | no          | no  | error   | A template condition whose type is ambiguous, always truthy or always falsy                     |

`prefer-immutable-resource` only recognizes a direct `resource` / `rxResource` / `ResourceRef` identifier. Autofix inserts `readonly` before the property name.

`prefer-protected-outputs` only recognizes a direct `output` / `OutputEmitterRef` identifier. Autofix rewrites `public` / `private` to `protected`, or inserts `protected` when no accessibility keyword is present.

### Ordered fields

The `ordered-*` rules sort fields by name with `localeCompare(name, "en")`, within groups of consecutive fields the rule selects. Any other member, such as a plain field, a method or a field another of these rules selects, a change of accessibility, `readonly` or `static`, or a blank line starts a new group. Groups are never merged or reordered.

Each unsorted group gets one report, and autofix rewrites it in one edit. A field moves with the comments above it and at the end of its line, and the line breaks and indentation between fields stay. When a field's initializer reads another field of its group through `this`, and sorting would move one past the other, the group is reported without a fix. A read through destructuring or the class name is not detected. Functions are recognized by name, not by their import.

#### `ordered-computeds`

A computed is a field initialized by a direct call to `computed`, with or without type arguments and options. A `computed()` callback runs on first read, not when the field initializes, so this rule replaces the read check above: the fix applies whatever the callbacks read, as long as every computed of the group writes its callback inline and passes no other argument that uses the instance's `this` or `super` (a `this` inside a `function` is that function's own). Such an argument runs during initialization and could read another computed, running its callback before the fields it reads exist, so the group is then reported without a fix. The guard does not follow which computed such an argument reaches: these groups are reported without a fix even when sorting them would be safe.

```ts
export class CartComponent {
	protected readonly count = computed(() => this.items().length);
	protected readonly subtotal = computed(() => sum(this.items()));
	protected readonly total = computed(() => this.subtotal() * 1.15);
}
```

#### `ordered-injections`

An injection is a field initialized by a direct call to `inject`, with or without type arguments and options: `inject(Router)`, `inject<Token>(TOKEN)` or `inject(Router, { optional: true })`. An access on the result, such as `inject(Store).state`, a call through a member and an assignment in the constructor are not injections.

```ts
export class ExampleComponent {
	private readonly api = inject(ApiService);
	private readonly router = inject(Router);

	private readonly config = inject(ConfigService);
	private readonly session = inject(SessionService);

	protected readonly logger = inject(Logger);
	protected readonly translate = inject(TranslateService);
}
```

The `functionNames` option replaces the list of injection functions, `["inject"]` by default:

```json
{
	"rules": {
		"angular/ordered-injections": ["error", { "functionNames": ["inject", "injectQuery"] }]
	}
}
```

#### `ordered-inputs`

An input is a field initialized by a direct call to `input`, `model`, `input.required` or `model.required`, with or without type arguments and options. Inputs and models sort together. An `@Input()` decorated field is not an input for this rule.

```ts
export class FieldComponent {
	readonly disabled = input(false, { transform: booleanAttribute });
	readonly label = input.required<string>();
	readonly value = model<string>();
}
```

#### `ordered-linked-signals`

A linked signal is a field initialized by a direct call to `linkedSignal`, in its callback or options form, with or without type arguments. As with `ordered-computeds`, its source, computation and equality functions run on first read, so the fix applies whatever they read, as long as every linked signal of the group writes them inline and nothing else it passes uses the instance's `this` or `super`. Such an expression runs during initialization: a source passed as `this.items` captures a field that may not exist yet, and a read of another linked signal runs its computation early. The group is then reported without a fix, even when sorting it would be safe.

```ts
export class ListComponent {
	protected readonly page = linkedSignal({ source: () => this.filter(), computation: () => 0 });
	protected readonly selected = linkedSignal(() => this.items()[0]);
}
```

#### `ordered-outputs`

An output is a field initialized by a direct call to `output` or `outputFromObservable`, with or without type arguments and options.

```ts
export class DialogComponent {
	protected readonly closed = output<void>();
	protected readonly opened = output<void>();
	protected readonly selected = outputFromObservable(this.selection$);
}
```

#### `ordered-queries`

A query is a field initialized by a direct call to `viewChild`, `viewChildren`, `contentChild`, `contentChildren`, `viewChild.required` or `contentChild.required`, with or without type arguments and options. View and content queries sort together.

```ts
export class TabsComponent {
	private readonly header = contentChild(HeaderDirective);
	private readonly panel = viewChild.required(PanelComponent);
	private readonly tabs = viewChildren(TabComponent);
}
```

#### `ordered-signals`

A signal is a field initialized by a direct call to `signal`, with or without type arguments and options. Its initial value is evaluated when the field initializes, so a signal that reads another one of its group through `this` must stay on the same side of it. When sorting by name would move one past the other, the fix splits the group with blank lines into the fewest groups sorted by name that keep every such pair in written order, including through transitive reads. Compatible reads stay in the same group, and existing groups are never merged.

```ts
export class PriceComponent {
	protected readonly source = signal(42);

	protected readonly amount = signal(this.source() * 2);
}
```

The group is reported without a fix when an initial value reaches the instance in a way the rule cannot follow: a call of a member that is not a signal field, a read of an accessor, `this` on its own or with a computed key, or `super`. A call on a member's value, as in `this.store.items()`, is not followed. A read inside an arrow function counts as a dependency, even when the function only runs later.

### `sort-metadata-arrays`

By default, the rule sorts only arrays whose order Angular ignores: an NgModule's `bootstrap`, `declarations`, `entryComponents`, `exports` and `schemas`, a component's `imports` and `schemas`, and the `inputs` and `outputs` of a component or directive. `@Pipe` and `@Injectable` have no metadata arrays.

The `sortOrderSensitive` option also sorts `providers`, `viewProviders` and an NgModule's `imports`. Their order can change behavior: the last provider of a token wins, `multi` providers such as `HTTP_INTERCEPTORS` run in array order, and later NgModule imports override the providers and routes of earlier ones. Turn it on only when nothing in those arrays depends on its position.

```json
{
	"rules": {
		"angular/sort-metadata-arrays": ["error", { "sortOrderSensitive": true }]
	}
}
```

`hostDirectives`, `styles` and `styleUrls` are never sorted: their order is the order the directives run in, or the CSS cascade.

Calls, such as `RouterModule.forRoot(routes)` or `provideRouter(routes)`, come first. Within each group, elements sort by code units, so `DModule` comes before `aModule`. An identifier sorts by its name, a call or member access by the identifier it starts from (`RouterModule` for `RouterModule.forRoot(routes)`), a string by its text, and a provider object by its `provide` token. Elements with the same key keep their order. A spread or any other element stays in place, and the elements on each side of it are sorted on their own.

Autofix swaps elements between their slots, so line breaks, indentation and a trailing comma stay. An array with a comment inside it is reported without a fix.

The decorator is recognized by name, not by its import, and only a metadata object literal written as its first argument is read. A standalone component's `imports` are treated as order-free, even when an imported NgModule brings providers.

### `no-template-method-calls`

Reports a method call in a component template, such as `{{ formatTotal(order) }}`, `@if (isValid())` or `[class.active]="isActive(item)"`, and allows signal reads such as `{{ title() }}` or `@for (item of items(); track item.id)`. It replaces `@angular-eslint/template/no-call-expression`, which compares names only and cannot tell the two apart.

The rule lints both kinds of files. In a component's `.ts` file, it checks the inline `template` and the `host` bindings of `@Component`. In an `.html` file, it checks the template for each component that names it in `templateUrl`, wherever that component is, and reports each call where the HTML writes it.

Types come from Angular's own compiler. The rule compiles the project with `@angular/compiler-cli`, as `ng build` does, and reads the type that Angular's template type-checking gives each callee. A callee is a signal when its type carries Angular's `SIGNAL` brand, so `signal`, `input`, `input.required`, `model`, `computed`, `linkedSignal`, `toSignal`, a resource's `value` and any `Signal<T>` are allowed, including through a chain such as `user().name()` or `store.items()`.

It needs Angular 22 or later, with `@angular/compiler-cli` and `typescript` as peer dependencies, which an Angular project already installs. It does not need typed linting: `parserOptions.projectService` and `project` are not read. It is not in `configs.recommended`, since it compiles the project; `configs.all` turns it on.

The `.html` files need their own config, with a template parser such as `@angular-eslint/template-parser`, and `configs.templates`. Under Oxlint, which does not lint HTML files, the rule checks inline templates and host bindings only.

```js
import angular from "@gabroberge/eslint-plugin-angular";
import angularEslint from "angular-eslint";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
	{
		files: ["**/*.ts"],
		extends: [angular.configs.all],
		languageOptions: { parser: tseslint.parser }
	},
	{
		files: ["**/*.html"],
		ignores: ["**/index.html"],
		extends: [angularEslint.configs.templateAll, angular.configs.templates]
	}
);
```

#### Projects

A file belongs to the project of the nearest `tsconfig.json` above it, or to a project that this file references, directly or through another project. The first of them that holds the component file, or a component for the template file, types it. This matches what the Angular CLI generates: a `tsconfig.json` that references `tsconfig.app.json` and `tsconfig.spec.json`. A file that none of these projects holds is not checked.

A `tsconfig` file that cannot be used, because it does not parse, extends a file that does not exist or sets an invalid option, stops the lint with an error that names it. A project the rule could not read would otherwise look clean.

A component with an error is still checked. While its decorator imports a name that does not resolve, for instance, its template is typed with what Angular could resolve, and what it could not resolve is not reported.

Each project is compiled once per ESLint process, on the first file that needs it, then updated from the previous compilation when a file changes. A change to its `tsconfig` file, or to a file it extends, compiles it again from scratch. An HTML file that is not a template, such as `index.html`, makes the rule compile every candidate project before giving up, so leave it out of the `.html` config.

#### What is reported

Methods on a non-signal value are reported, including `resource.hasValue()`, a `protected` method and a function-valued property.

Names the template declares are typed as Angular types them: the value of a `@let`, the items of a `@for` collection, the alias of an `@if (…; as x)` or of `*ngIf="… as x"`, a `#ref` and a `let-x` variable. So `item.label()` inside `@for (item of items(); …)` is reported when `label` is a method, and allowed when it is a signal. A local name that shadows a component member is not mistaken for it.

Beyond the template, the rule checks the `track` expression of `@for` and the property bindings of the decorator's `host` object, such as `"[class.active]": "isActive()"`.

A call is reported at its position in the inline template, the host binding or the template file. An inline template that angular-eslint's `processInlineTemplates` extracts is skipped, since the `.ts` file reports it.

When several components share a template file, the template is typed once for each of them. A call that is a method for every component is reported as usual. A call that is a method for only some of them is reported once, and the message names those components.

#### What is not reported

- Event bindings, such as `(click)="save()"`: calling a method is what a handler is for.
- A callee that Angular types as `any`: `$any(x)` and anything called on its result, a name the component does not declare, or a `let-x` variable whose directive does not type its context.
- A binding to a directive or component that the component does not import. Angular rejects that template and does not type the expression.
- Signal Forms fields: `form()` and `form.email()` return a `FieldState`, which reads reactive state. A method of the component that returns a `FieldState` is still a method.
- `@HostBinding` members, and the `host` of a `@Directive`.

#### Limitations

ESLint hands a rule one file at a time and nothing else, which sets these limits:

- An unsaved change to a component is used for its template files once ESLint has linted that component. An editor does not lint a template file again when only its component changes, so the template's reports update once the template is edited or reopened.
- A file closed without saving keeps its unsaved content in the ESLint process until the file is linted again or changes on disk.
- ESLint's cache does not know that a template file depends on its component. After changing only the component, lint its templates without `--cache`.
- A change on disk is seen through the file's modification time, read at most once per second. A change to `node_modules` needs a restart of the ESLint process.
- With `--concurrency`, each worker compiles the projects it needs. The reports are the same, but memory grows with the number of workers and the run is not faster: on 2,400 files, four workers took as long as one and three times the memory.
- A call in an inline template is reported in the `.ts` file, so it is disabled with a TypeScript comment, such as `// eslint-disable-next-line` above a one-line template or `/* eslint-disable */` and `/* eslint-enable */` around a longer one. An HTML comment inside an inline template has no effect on this rule. In a template file, `<!-- eslint-disable-next-line -->` works as usual.

### `no-impure-pipes`

Reports an impure pipe in a component template, on the name of the pipe: `{{ order | json }}`, `{{ items | slice: 0 : 3 }}` or a pipe of the application declared with `pure: false`. Angular runs an impure pipe again on every change detection, whether or not its input changed. A pure pipe runs only when its input changes, and so does a `computed()` signal of the component.

Whether a pipe is impure comes from its Angular metadata, not from its name. For a pipe of the project, it is the `pure` flag of its `@Pipe` decorator. For a pipe of a dependency, whose declaration file does not say, it is the `pure` flag of the definition that the package compiles, read from the JavaScript its `package.json` leads to. A pure pipe of the application named `async` is not reported, and an impure pipe is reported under any name, whether the component imports it directly or through an NgModule.

The impure pipes of `@angular/common` are reported too: `json`, `keyvalue` and `slice`. Turn the rule off for a use that is intended.

The one exception is the `AsyncPipe` of `@angular/common`, which is left to `no-async-pipe`: that rule recommends a signal instead, as a warning. The pipe is identified by the class Angular resolves the name to, not by the name `async`: an impure pipe of the application named `async` is still reported here. The rule has no option to allow other pipes.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a pipe name is impure for only some of them, the message names those components.

Not reported:

- A name that Angular resolves to no pipe. The compiler already rejects it.
- A pipe of a dependency whose purity cannot be read: the package compiles it in no script that its `package.json` names, or two of its pipe classes share a name with different purities.

### `no-async-pipe`

Recommends a signal over the `async` pipe in a component template, and reports the pipe on its name: `{{ total$ | async }}`, `@if (user$ | async; as user)` or `*ngIf="user$ | async as user"`. A signal is read like any other state of the component, can be given an initial value where the pipe gives `null`, and can feed `computed()`. For an observable, `toSignal()` makes one:

```ts
// Before: {{ total$ | async }}
protected readonly total$ = this.orders.total$;

// After: {{ total() }}
protected readonly total = toSignal(this.orders.total$, { initialValue: 0 });
```

It is an architectural recommendation, not a ban, so the rule warns by default. Turn it off where the pipe is the better tool, for example for a stream that must only be subscribed to while a part of the template is rendered.

The rule has no fix. `toSignal()` subscribes when the component is created and unsubscribes when it is destroyed, while the pipe subscribes when its part of the template renders: replacing one with the other changes when the subscription starts and ends, which is a decision for the author.

The pipe reported is the `AsyncPipe` of `@angular/common`, whether the component imports it directly or through `CommonModule`. It is identified by the class Angular resolves the name to, not by the name `async`: a pipe of the application named `async` is not reported. `no-impure-pipes` leaves that same `AsyncPipe` alone, so one use is never reported by both rules.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and `async` is Angular's pipe for only some of them, the message names those components.

### `no-deprecated-template-api`

Reports a deprecated API that a component template uses, on the name the template writes. Angular's compiler does not report these at build time: only its language service does, as suggestions in an editor.

The rule asks Angular's compiler what each name of the template resolves to, and reads the `@deprecated` tag of its TypeScript declaration, in the project or in a dependency. The message names the API and quotes the tag:

| Use                                                       | Reported on   | Message                                                |
| --------------------------------------------------------- | ------------- | ------------------------------------------------------ |
| A member read by an expression: `{{ account.login }}`     | `login`       | `` `login` is deprecated: Use `name` instead. ``       |
| A component: `<app-old-card />`                           | the tag name  | ``The component `OldCard` is deprecated: … ``          |
| A directive: `<p appOldTip>`, `<p *ngIf="visible">`       | the attribute | ``The directive `NgIf` is deprecated: … ``             |
| An input: `<app-card [width]="size" />`                   | `width`       | ``The input `width` of `Card` is deprecated: … ``      |
| An output: `<app-card (dismissed)="close()" />`           | `dismissed`   | ``The output `dismissed` of `Card` is deprecated: … `` |
| A pipe, by its class or its `transform`: `{{ x \| old }}` | the pipe name | ``The pipe `old` is deprecated: … ``                   |

Members are checked wherever the template reads them: interpolations, property and event bindings, control flow, `@let`, the `track` of `@for` and the `host` bindings of the decorator.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and an API is deprecated for only some of them, the message names those components.

Not reported:

- A name that Angular resolves to nothing, or types as `any`.
- A name the template declares, such as a `@let` or a `@for` item. The deprecated member it is declared from is reported.
- A method or a `transform` with several overloads, unless each of them is deprecated. A call is not matched to the overload it resolves to.
- The inputs and outputs of a deprecated component or directive: the component or directive is reported.
- A deprecated host directive, where the template uses its host.

### `strict-boolean-template-expressions`

Reports an expression that a component template uses as a condition without a type that makes a sound one. It is the template counterpart of typescript-eslint's [`strict-boolean-expressions`](https://typescript-eslint.io/rules/strict-boolean-expressions/), which does not see templates. Neither Angular's compiler nor its extended diagnostics check the type of a condition.

A condition is:

- the expression of an `@if` or an `@else if`, and of a `when` trigger of a `@defer`;
- the expression bound to `NgIf` of `@angular/common`, as `*ngIf="…"` or `[ngIf]="…"`;
- the test of a ternary, the operand of `!`, and the left operand of `&&` and `||`;
- both operands of an `&&` or an `||` that is itself a condition.

The type of each comes from Angular's type-checking of the template, so a pipe gives the type of its value and a type is narrowed as the template narrows it. A condition is reported when:

| Its type                                                                                            | For example                                                                         |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| is false for several kinds of values: `null` or `undefined`, `false`, `0` or `NaN`, an empty string | `number \| undefined`, `boolean \| undefined`, `string \| null`, `string \| number` |
| is always truthy and may be an object                                                               | an object, an array, a signal that is not called                                    |
| is always `null` or `undefined`                                                                     | `null`                                                                              |

```html
<!-- count: Signal<number | undefined> -->
@if (count()) { … }
<!-- The condition on `number | undefined` is ambiguous: it is false for `null` or `undefined`, and for `0` or `NaN`. Compare it explicitly, so the condition says which case it tests. -->

@if (count() !== undefined) { … }
<!-- accepted -->
```

A boolean, a string, a number and a nullable object are sound conditions: only one kind of value makes each false. So are `@if (user(); as user)`, `@if (items().length)` and `@if (user$ | async; as user)`.

This is what `strict-boolean-expressions` reports with its default options, except for a union such as `User | false`, which it reports and this rule accepts: only `false` makes it false. The rule has no option. Each option of `strict-boolean-expressions` accepts or rejects one of these ambiguities, and a template settles any of them with an explicit comparison or `??`.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a condition is unsound for only some of them, the message names those components.

Not reported:

- A condition that Angular types as `any` or `unknown`, or as a type parameter without a constraint: `$any(x)`, a name the component does not declare, or a `let-x` variable whose directive does not type its context.
- A class, style or attribute binding, such as `[class.active]="count()"`. Angular reads its truthiness, but it is no condition of the template.
- The right operand of an `&&` or an `||` that is not itself a condition, such as `{{ name || fallback }}`, and the operands of `??`.
- A project without `strictNullChecks`: its types do not say what may be `null` or `undefined`.

### `prefer-exhaustive-template-switch`

Reports a `@switch` over a finite set of values that has no `@case` for each of them and no `@default` for the rest. Such a block renders nothing for the value it misses, and keeps compiling when a member is added to the type.

The set is finite when the type of the expression, as Angular's type-checking of the template gives it, is a union of string, number and bigint literals, an enum (string, numeric or `const`), or `boolean`, with `null` and `undefined` where the type has them.

```ts
type Status = "idle" | "loading" | "done";

@Component({
	template: `
		@switch (status()) {
			@case ("idle") {
				<app-idle />
			}
			@case ("loading") {
				<app-spinner />
			}
		}
	`
})
export class StatusView {
	protected readonly status = signal<Status>("idle");
}
// The `@switch` on `Status` has no `@case` for `"done"`: add a `@case` for each, or a `@default` for the rest.
```

The message lists up to five values as TypeScript prints them, then how many more there are. The cases are checked against the type itself, so a signal read as `@switch (status())` needs nothing in the template. Cases that share a block, as `@case ("idle") @case ("loading") { … }`, each count. The rule has no option and no fix.

Not reported:

- A `@switch` with a `@default` of any form: it says what happens to the rest, an empty `@default {}` for a template that renders nothing for them.
- An open type: `string`, `number`, an object, `any`, `unknown`, a type parameter.
- A `@switch` with a `@case` whose type is not exactly one unit type, such as a `string` variable or a union of literals: it may match any value.
- `[ngSwitch]`.

`@default never;` is Angular's own check: the compiler rejects a switch that misses a member. It relies on narrowing, so it does not work on a call or a signal read, as `@switch (status()) { … @default never; }`, which fails on a switch that has every case. This rule covers a switch with no `@default`, and leaves one with `@default never;` to the compiler. A `@case` that can never match is already a compiler error. [`require-switch-default`](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/require-switch-default.md) of `@angular-eslint/template` requires a `@default`, which hides a new member from this rule: a project that uses both gets no check of the members of a switch.

The rule is typed and configured like [`strict-boolean-template-expressions`](#strict-boolean-template-expressions): it lints inline templates and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the type differs, the message names the components that miss a value.

### `no-unsafe-template-member-access`

Reports a member that a component template reads from a value Angular types `any`: a property read, a safe read (`?.`) and a keyed read (`[key]`). It is the template counterpart of typescript-eslint's [`no-unsafe-member-access`](https://typescript-eslint.io/rules/no-unsafe-member-access/), which does not see templates. A value typed `any` turns the type-checking of everything read from it off, and neither `strictTemplates` nor Angular's extended diagnostics report it.

```html
<!-- payload: any; rows: Signal<any[]> -->
<h2>{{ payload.user.name }}</h2>
<!-- `user` is read from a value typed `any`, so the read is unchecked. Give the receiver a type. -->

<p>{{ rows()[0].label }}</p>
<!-- `label` is read from a value typed `any`, so the read is unchecked. Give the receiver a type. -->

<ng-template let-row>{{ row.total }}</ng-template>
<!-- `total`, as `row` has no typed context -->
```

The type of the receiver comes from Angular's type-checking of the template, so it is narrowed as the template narrows it. Rendering expressions, event handlers, the `track` of a `@for` and `host` bindings are all read. A property read is reported on the member name, and a keyed read on its brackets. Of a chain of reads from `any`, such as `payload.user.name`, only the first is reported, as typescript-eslint does: the others read from what it gave.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the receiver is `any` for only some of them, the message names those components. The rule has no option and no fix.

Not reported:

- A member read from `unknown`, which the compiler rejects, or from a type that is `any` only nested, such as `any[]`: `rows()[0]` is read from a typed list.
- A typed receiver read with a key typed `any`, such as `labels[payload.key]`: the key is where `any` is read, and that read is reported.
- A name Angular could not resolve: the compiler already reports it.
- `$any(x)`, which is how a template opts out of type-checking: what is read from it, or from a member of it, is not reported.

The rule overlaps with `no-unsafe-template-call`, `no-unsafe-template-assignment` and `no-unsafe-template-argument`, which report what is done with a value typed `any`. On `payload.format()`, this rule reports `format` and `no-unsafe-template-call` reports the call, as their typescript-eslint counterparts do. Angular has no diagnostic for these reads, and `no-template-method-calls` leaves a callee typed `any` alone.

### `no-unsafe-template-call`

Reports a call that a component template makes of a value Angular types `any`: a call, a safe call (`?.()`) and a tagged template literal. It is the template counterpart of typescript-eslint's [`no-unsafe-call`](https://typescript-eslint.io/rules/no-unsafe-call/), which does not see templates. Such a call is unchecked: the callee may not be a function, its arguments are not verified and its result is `any` again.

```html
<!-- legacy: any -->
<span>{{ legacy.format(total()) }}</span>
<button (click)="legacy.save($event)">Save</button>
<ng-template let-action><button (click)="action()">Run</button></ng-template>
<!-- A value typed `any` is called, so neither the call nor its arguments are checked. Give the callee a type. -->
```

The type of the callee comes from Angular's type-checking of the template, so it is narrowed as the template narrows it. Rendering expressions, event handlers, the `track` of a `@for` and `host` bindings are all read, and the call is reported on its callee. A pipe is not a call: what it is given belongs to `no-unsafe-template-argument`.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the callee is `any` for only some of them, the message names those components. The rule has no option and no fix.

Not reported:

- A callee typed `Function` or `unknown`.
- A name Angular could not resolve: the compiler already reports it.
- `$any(x)`, which is how a template opts out of type-checking: a call of it, or of a member of it, is not reported.

`no-template-method-calls` leaves a callee typed `any` alone and does not read event handlers: this rule closes the first gap and adds the second. On `legacy.format()`, `no-unsafe-template-member-access` reports `format` and this rule reports the call, as their typescript-eslint counterparts do. Angular has no diagnostic for these calls.

### `no-unsafe-template-assignment`

Reports an expression Angular types `any` that a component template binds to an input of a component or a directive: a property binding, a two-way binding or an attribute of a structural directive. It is the template counterpart of typescript-eslint's [`no-unsafe-assignment`](https://typescript-eslint.io/rules/no-unsafe-assignment/), which does not see templates. `strictTemplates` checks that a bound value fits its input, and `any` fits everything: the type of the input then guarantees nothing about what it receives.

```html
<!-- payload: any; title = input<string>() -->
<app-card [title]="payload.title" />
<!-- An expression typed `any` is bound to the input `title`, which accepts `string`, so the binding is unchecked. Give the expression a type. -->
```

What an input accepts is what Angular's type-checking of the template assigns it, not what it holds: a signal input, `model()` and a two-way binding accept the type they declare, and an input with a `transform` accepts the type of the parameter of the transform. The expression is reported, and the message names the input and the type it accepts. Rendering expressions and `host` bindings are read like the rest of the template.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the value is `any` for only some of them, the message names those components. The rule has no option and no fix.

Not reported:

- An input that accepts `any` or `unknown`, such as `input<unknown>()` or `[(ngModel)]`: it accepts anything by design.
- A DOM property, an attribute, a class or a style binding, such as `[value]="payload.name"` on an `<input>`: Angular does not hold them to a type, and they set no input.
- A `@let`, an event binding and an input set by a static attribute.
- `any` nested in the type of the value, such as `any[]` bound to `input<string[]>()`.
- An input of an `@Input()` with a `transform` function, and an input that several directives of the element declare: Angular does not resolve the type they accept to a single one.
- A name Angular could not resolve, which the compiler already reports, and `$any(x)`, which is how a template opts out.

`no-unsafe-template-member-access` reports `payload.title` as a read and this rule reports where it lands: both fire on one expression, as typescript-eslint's do. Angular has no diagnostic for these bindings, since a wrong but known type is already rejected and only `any` is left to this rule.

### `no-unsafe-template-argument`

Reports an argument Angular types `any` that a component template gives to a parameter with a stricter type: an argument of a call, and the value and the arguments of a pipe. It is the template counterpart of typescript-eslint's [`no-unsafe-argument`](https://typescript-eslint.io/rules/no-unsafe-argument/), which does not see templates. `any` fits every parameter, so neither `strictTemplates` nor the signature of the method or of the pipe protects anything against it.

```html
<!-- payload: any; select(id: number): void -->
<button (click)="select(payload.id)">Select</button>
<!-- An argument typed `any` is given to a parameter typed `number`, so the argument is unchecked. Give the argument a type. -->

<span>{{ payload.total | currency: payload.code }}</span>
<!-- `payload.total`: parameter typed `string | number`; `payload.code`: parameter typed `string | undefined` -->
```

The parameter is the one of the signature that Angular's type-checking of the template resolves the call to, so a pipe is the call of its `transform`, its value first. Rendering expressions, event handlers, the `track` of a `@for` and `host` bindings are all read. `(change)="name.set(payload.value)"` is an ordinary call: it is reported when `name` is a `WritableSignal<string>`. An `$event` typed `any`, as that of an `output<any>()`, is an argument like another.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the argument is `any` for only some of them, the message names those components. The rule has no option and no fix.

Not reported:

- An argument given to a parameter typed `any` or `unknown`, such as that of `JsonPipe.transform`.
- An argument of a callee typed `any`: it has no typed parameter, and `no-unsafe-template-call` reports the call.
- An argument that a spread stands for, and the ones after it, and `any` nested in the type of an argument, such as `any[]`.
- An argument given to a parameter of a generic signature that the call resolved from the argument itself.
- An argument of an overloaded method or pipe, unless every overload types the parameter at its position: TypeScript resolves a call with an `any` argument to the first overload that fits, so the signature is not known with certainty. `currency` and `date` are reported, as none of their overloads accepts anything. The message gives the type of the parameter of the overload TypeScript picked.
- A name Angular could not resolve, which the compiler already reports, and `$any(x)`, which is how a template opts out.

`no-unsafe-template-member-access` reports `payload.total` as a read and this rule reports where it is given: both fire on one expression, as typescript-eslint's do. Where `no-template-method-calls` is on, what this rule adds is pipes and event handlers.

### `restrict-template-interpolation`

Reports a value that a component template converts to a string whose text is not useful, in a text or attribute interpolation (`{{ x }}`, `title="{{ x }}"`) and in a substitution of a template literal written in an expression. It is the template counterpart of typescript-eslint's [`restrict-template-expressions`](https://typescript-eslint.io/rules/restrict-template-expressions/) and [`no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string/), which do not see templates. The template compiles whatever the type, and the mistake shows in the browser.

The type of each expression comes from Angular's type-checking of the template, so a pipe gives the type of its value and a type is narrowed as the template narrows it. A value is reported when its type may be:

| Its type                                                          | It renders            |
| ----------------------------------------------------------------- | --------------------- |
| an object without a `toString` of its own, or an array of objects | `[object Object]`     |
| a function, such as a method that is not called                   | its source code       |
| `null` or `undefined`, in a template literal only                 | `null` or `undefined` |

```html
<!-- address: Signal<Address> -->
<p>{{ address() }}</p>
<!-- This interpolation converts a value of type `Address` to `[object Object]`: read a property or format the value. -->

<p>{{ `Due ${dueDate()}` }}</p>
<!-- This template literal converts a value of type `string | undefined` to `null` or `undefined`: give it a default with `??`. -->
```

Each member of a union is judged. An object that declares or inherits a `toString` other than that of `Object`, as a `Date` or a class with `toString()` does, is accepted, and so is an array whose elements stringify well. Angular renders nothing for `null` and `undefined` in an interpolation, so they are only reported in a template literal. The rule has no option.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a value is poor for only some of them, the message names those components.

Not reported:

- A value that Angular types as `any` or `unknown`, or as a type parameter without a constraint: `$any(x)`, or a name the component does not declare.
- A signal that is not called, written alone in an interpolation, as `{{ count }}`: Angular's own NG8109 reports it. A signal that is not called in a template literal, or next to other values in an interpolation, is a function and is reported here.
- Other bindings that convert to a string, such as `[attr.aria-label]` or `[textContent]`.

An observable or a promise is an object, so `{{ orders$ }}` is reported here like any other object. Another rule may report it too, with a more specific message.

### `restrict-template-plus-operands`

Reports an operand of a `+` in a component template whose addition or concatenation is ambiguous, though TypeScript accepts it. In a template `+` concatenates as soon as one side is a string, and converts the other side without a word. It is the template counterpart of typescript-eslint's [`restrict-plus-operands`](https://typescript-eslint.io/rules/restrict-plus-operands/), which does not see templates. It reads the `+` of rendering expressions and of event handlers.

The type of each operand comes from Angular's type-checking of the template. An operand is reported when:

| Its type                                                                                                                    | The `+`                                                                 |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| is `any`, unless `$any()` gives it                                                                                          | adds numbers or concatenates strings, as it turns out                   |
| may be `null` or `undefined`, an object without a `toString` of its own, or a function, where the other operand is a string | gives `undefined`, `[object Object]` or the source code of the function |

```html
<!-- order: Signal<Order>, dueDate: Signal<string | undefined>, payload: any -->
<p>{{ 'Order: ' + order() }}</p>
<!-- This `+` concatenates a string with a value of type `Order`, which gives `[object Object]`: read a property or format the value. -->

<p>{{ 'Due ' + dueDate() }}</p>
<!-- This `+` concatenates a string with a value of type `string | undefined`, which gives `null` or `undefined`: give it a default with `??`. -->

<p>{{ payload.count + 1 }}</p>
<!-- This operand of `+` is typed `any`, so `+` adds numbers or concatenates strings as its value turns out. Give it a type, or cast it with `$any()` where the ambiguity is intended. -->
```

A string with a number or a boolean, two numbers, two bigints and two strings are accepted, as is a string with an object that has its own `toString`, such as a `Date`, or with an array of strings. `'Page ' + page()` is common and harmless, and the rule has no option. A chain `a + b + c` reports each operand once, on the operand.

Not reported:

- An operation that TypeScript rejects, such as `order() + 1` or `maybeNumber + 1`: Angular's type-checking already reports it.
- An operand cast with `$any()`.
- An operand that is itself a `+`: the `+` that reads the `any` reports it.
- An operand typed `unknown` or as a type parameter without a constraint.
- The other operators.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and an operand is ambiguous for only some of them, the message names those components.

It reports the same conversion as [`restrict-template-interpolation`](#restrict-template-interpolation), through `+` instead of an interpolation, and `@angular-eslint/template/prefer-template-literal` moves these cases to template literals, which that rule reports. An uncalled signal in a `+` is not covered by Angular's NG8109, which only reads interpolations.
A condition always truthy because it is an object, or always `null` or `undefined`, is also reported by [`no-unnecessary-template-condition`](#no-unnecessary-template-condition), as typescript-eslint's `strict-boolean-expressions` and `no-unnecessary-condition` both report it.

### `no-unnecessary-template-condition`

Reports a condition, an operator or a comparison of a component template whose outcome its types decide. It is the template counterpart of typescript-eslint's [`no-unnecessary-condition`](https://typescript-eslint.io/rules/no-unnecessary-condition/), which does not see templates, and like it covers comparisons too: there is no separate rule for them. Angular's compiler checks none of these: with `@angular/compiler-cli` 22, `strictTemplates` and every extended diagnostic as an error, `{{ settings?.title }}` and `{{ settings ?? fallback }}` on a non-nullable `settings` compile clean, though NG8107 and NG8102 are documented for them.

| Reported                                                                                               | For example                                                          |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| A condition whose type is always truthy or always falsy                                                | `@if (settings)` on an object, `@if (legacyMode)` on `false`, `null` |
| A `?.` whose receiver is never `null` or `undefined`                                                   | `{{ settings?.title }}` on a `Settings`                              |
| A `??` whose left operand is never `null` or `undefined`, or always is                                 | `{{ settings.title ?? 'Untitled' }}` on a `string`                   |
| An `===`, `!==`, `==` or `!=` with `null` or `undefined` of a value never, or always, that value       | `user() !== null` on a `Signal<User>`, `count != null` on a `number` |
| An `===`, `!==`, `==` or `!=` of two values of the same single literal type, as after narrowing        | `mode !== 'edit'` inside `@if (mode === 'edit')`                     |
| An `===`, `!==`, `==` or `!=` of a read with itself, such as `label === label`, unless it may be `NaN` | `label === label` on a `string`                                      |

Conditions are those of [`strict-boolean-template-expressions`](#strict-boolean-template-expressions). Types come from Angular's type-checking of the template, so they are narrowed as the template narrows them, the variable of `@if (draft; as current)` included:

```html
<!-- draft: Draft | null -->
@if (draft) {
<p>{{ draft && draft.text }}</p>
<!-- The condition on `Draft` is always true. Remove it, or fix the type if it does not say the truth, as for a required input read before it is set or an array element without `noUncheckedIndexedAccess`. -->
}

<!-- user: Signal<User | null> -->
@if (user()) { @if (user()) { … }
<!-- accepted: a call is not narrowed -->
}
```

The message prints the types and says to remove the condition or the operator. A type may not say the truth, as for a required input read before Angular sets it or an array element read without `noUncheckedIndexedAccess`: the message then says to fix the type, and a defensive condition is reported until it does.

A `readonly` flag such as `protected readonly showBeta = false` has the type `false`, so a condition on it is reported. Widen its type, as with `showBeta: boolean = false`, when the condition is meant to stay.

The rule errors by default and has no option and no fix. It is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and an outcome is decided for only some of them, the message names those components.

Not reported:

- The condition of an `@if`, an `@else if` or `NgIf` that declares an alias, such as `@if (form(); as form)`, as always true: it is written for its alias. The left operand of an `&&` or an `||` within it is still a condition of its own.
- A value that Angular types as `any` or `unknown`, or as a type parameter.
- Anything in a project without `strictNullChecks`: its types do not say what may be `null` or `undefined`.
- A comparison of types that do not overlap, such as `status() === 'nope'` on `'idle' | 'busy'`, `count === label`, a comparison an outer `@if` made false, or an `@case` the `@switch` value never takes: TypeScript rejects them, with TS2367 and TS2678.
- Relational operators, a comparison of a `boolean` with `true` or `false`, `typeof`, `in`, and tautologies across operands such as `a === 'x' || a !== 'x'`.
- A `?.` after another `?.` of the same chain, such as the second one of `draft?.name?.length` with a `string` name: the type of `draft?.name` includes the `undefined` of the first.
- Truthiness outside conditions, such as `[class.active]="settings"`.

A condition always truthy because it is an object, or always `null` or `undefined`, is also reported by `strict-boolean-template-expressions`, as typescript-eslint's `strict-boolean-expressions` and `no-unnecessary-condition` both report it. `no-unnecessary-template-type-assertion` covers the same question for `!`.

### `no-non-reactive-template-reads`

Reports a read of mutable state that a component template makes without a signal. Assigning such a property does not notify Angular by itself: the view shows the new value only when something else triggers change detection, such as an event listener of the template, a signal the template reads, or zone.js. A signal notifies Angular when it is set, so a template that reads it is refreshed for that reason alone.

The rule is opinionated: it is for components whose state lives in signals. It warns by default. Turn it off where a plain property is intended.

```ts
export class Orders {
	protected count = 0; // {{ count }} is reported
	protected readonly state = { loading: false }; // {{ state.loading }} is reported on `loading`
	protected readonly total = signal(0); // {{ total() }} is accepted
	protected readonly limit = 10; // {{ limit }} is accepted
}
```

The rule follows each chain of member reads from the component, such as `store.user.name`, and reports the first member that is a property which can be assigned again and holds plain data. The message names the path, as in `store.user`. What a name is comes from Angular's compiler and from its TypeScript declaration, in the project or in a dependency, not from how the expression is written.

Not reported:

- A signal, a Signal Forms field or a function: it is called to be read. A property that holds one is accepted whether or not it is `readonly`.
- Data derived from a signal: `user().name`, and anything else a call, a pipe or a keyed read gives.
- A constant: a `readonly` property, an enum member, a property of an object written `as const` or typed `Readonly<…>`, the `length` of a `readonly` array.
- A name the template declares: a `@let`, an `@if` alias, a `@for` item and its variables, a `#reference`. The expression that gives it its value is checked.
- An input of the component, such as an `@Input()` property: Angular sets it and checks the template.
- The handler of an event binding, which does not render the template.

A `readonly` property is a constant reference, so its content is checked through the properties read from it: `items.length` is reported for a `readonly items: Item[]`, and accepted for a `readonly items: readonly Item[]`.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a read is not reactive for only some of them, the message names those components.

#### Limitations

- A method and an accessor are not judged, whatever they read: `{{ total }}` is accepted for a `get total()` that returns a mutable field.
- Iterating a mutable array held by a `readonly` property, as `@for (item of items; …)` does, is not reported, and neither are the properties of its items.
- A keyed read, such as `items[0]` or `byId[id]`, is not judged, and neither is what is read from it.
- A mutable property that holds an observable is reported, though `async` subscribes to it: make it `readonly`.

### `no-unstable-track-expression`

Reports the `track` expression of a `@for` that gives no key that identifies an item. `@for` compares the keys of its rows by identity: a key that is a new object each time the expression is evaluated never matches, so Angular destroys and recreates every row on each change of the collection, with the focus, the selection and the state of the components in them. Angular only warns of it at run time, in development mode (NG0956), once the list has been recreated, and none of its compile-time diagnostics sees it.

A `track` expression is reported when its value is:

- an object literal, an array literal or an arrow function, a new identity each time. The value of the whole expression counts, through parentheses, either branch of a ternary, the right operand of `&&` and either operand of `||` and `??`. The literal itself is reported, from what the syntax says, in every component that uses the template;
- a function, a method or a signal that is not called, as in `track trackById` or `track item.version`: one value for every item, the opposite failure. It is decided from the type Angular gives the expression.

```html
@for (line of lines(); track { order: line.orderId, sku: line.sku }) { … }
<!-- The `track` expression gives a new object literal each time it is evaluated. `@for` compares keys by identity, so every row is destroyed and recreated on each change. Track a primitive key, such as a property that identifies the item, or a string built from several properties. -->

@for (line of lines(); track `${line.orderId}-${line.sku}`) { … }
<!-- accepted: strings are compared by value -->
```

Not reported:

- A key that is a property, a string built from several, `$index` or the item itself.
- A literal that is only part of the expression, such as `{ a: line.id }.a` or `ids[line.key]`, which give a stable value.
- A call or a pipe, such as `track keyOf(line)`: what it returns is not known without its body, and [`no-template-method-calls`](#no-template-method-calls) reports the call.
- A `track` expression that Angular types as `any` or `unknown`, or as a type parameter without a constraint.
- The `trackBy` of `*ngFor`.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a `track` expression is a function that is not called for only some of them, the message names those components.

Angular's extended diagnostic NG8115 (`uninvokedTrackFunction`) covers `track trackByName` in its documentation, but with `@angular/compiler-cli` 22.3.4 the name is in the compiler's deprecated diagnostics and a method used as `track` compiled without one.

### `no-shadowed-template-members`

Reports a name that a template declares and that hides another one in the scope of its declaration. Every read of the name in that scope gets the template's declaration, not the component's member of the same name or the variable of the enclosing scope. `<input #title />` next to `{{ title }}` renders the element, not the property, and the template still compiles when the types happen to fit.

```ts
@Component({
	selector: "app-orders",
	template: `
		<h1>{{ title }}</h1>
		<input #title />

		@for (order of orders(); track order.id) {
			@for (order of order.children; track order.id) {}
		}
	`
})
export class Orders {
	protected readonly title = "Orders";
	protected readonly orders = signal<Order[]>([]);
}
```

Both declarations are reported on their name: "The template reference `title` hides the member `title` of the component: …" and "The `@for` item `order` hides the `@for` item `order` of an enclosing scope: …".

The declarations are `@let`, the item of a `@for` and its aliases (`let i = $index`), the alias of `@if (…; as x)`, `@else if` and `*ngIf="… as x"`, the variables of an `<ng-template>` and of a structural directive, `#ref` references, and the parameters of an arrow function. The rule has no option and no fix: renaming changes what the template reads.

A name hides a member when it is an instance property, method or accessor of the component class, inherited ones included, as the type checker lists them. It hides a variable when an enclosing scope declares it. Scopes are Angular's: each block (`@if` branch, `@for` and its `@empty`, `@switch` case, `@defer` and each of its parts) and each `<ng-template>` or structural directive opens one, a `#ref` belongs to the scope of the template its element is in and is visible there before its declaration too, and the parameters of an arrow function are scoped to the arrow. A name that hides both is reported for the enclosing variable.

Not reported:

- An alias or a `@let` whose value is exactly a read or a call of the member it is named after: `@if (user(); as user)`, `@if (user; as user)`, `*ngIf="user as user"`, `@let user = user()`. The alias is the member's own value, so no reader is misled. `*ngIf="user$ | async as user"` is not exempt: its value is another member's.
- A `#ref` that the view query named after it resolves to: `<dialog #dialog>` with `dialog = viewChild<ElementRef<HTMLDialogElement>>("dialog")`, or `#item="ngMenuItem"` with `item = viewChild.required<MenuItem>("item")`. The field must be initialized with the `viewChild()` or `viewChild.required()` of `@angular/core`, given the name of the reference as its only argument, and the reference must be all the query can match: the only `#ref` of this name in the template, outside a `@for`. Where the template reads the reference or the query does not matter.
- A name declared twice in the same scope: Angular rejects it itself (NG8006, NG8017).
- The implicit variables of a `@for`, such as `$index`.
- An ES `#private` member, which a template cannot read.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and the name is a member of only some of them, the message names those components.

#### Limitations

- `this.title` still reads the member, so a template that uses it is not confused by the shadowing; the declaration is reported all the same.
- A reference named like a query stays reported when the query is not known to resolve to it: a query with options (`read` gives another value than the reference's), `viewChildren()`, `contentChild()` and `contentChildren()` (a content query does not match the component's own template), `@ViewChild()` and the other decorators, a query the component inherits, and a function named `viewChild` that is not Angular's. So do several references of the same name, of which the query gets the first rendered, and a reference in a `@for`.
- A reference in an `<ng-template>` or under a structural directive such as `*ngFor` is taken to be rendered once.
- Angular's extended diagnostics may cover the `#ref` case natively someday (angular/angular#45227); the other cases remain.

### `no-unnecessary-template-type-assertion`

Reports a non-null assertion, `!`, in a component template on a value that is never `null` or `undefined` where the template writes it. It is the template counterpart of typescript-eslint's [`no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/), which does not see templates. A `!` that outlives the type it worked around still reads as "this can be null here", and hides the regression if the value becomes nullable again.

The type of the operand comes from Angular's type-checking of the template, so it is narrowed as the template narrows it: by an `@if`, by `NgIf`, and for the alias of `@if (user(); as current)`.

```html
<!-- title: Signal<string>; draft: Draft | null -->
<h1>{{ title()! }}</h1>
<!-- This `string` is never `null` or `undefined` where it is written. Remove the `!`. -->

@if (draft) {
<p>{{ draft!.text }}</p>
}
<!-- This `Draft` is never `null` or `undefined` where it is written. Remove the `!`. -->
```

A call is not narrowed, so `@if (user()) { {{ user()!.name }} }` keeps its `!`, and so does any `!` on a nullable value.

The fix removes the `!`. It is withheld when the assertion is unnecessary for only some of the components that share a template file, in which case the message names them, and when the `!` is not where the template's offsets say, as in an inline template written with escapes.

The rule has no option. It is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations.

#### Not reported

- A value typed `any` or `unknown`, a value whose type is a type parameter, and a value Angular gives no type.
- Any assertion in a project whose compiler options do not enable `strictNullChecks`.
- `items[0]!` when `noUncheckedIndexedAccess` makes the element possibly `undefined`; the checker decides.
- A redundant `?.` or `??`.

`@angular-eslint/template/no-non-null-assertion` reports every `!` whatever the type: a project that enables it has no use for this rule. `$any()` is another concern, covered by `@angular-eslint/template/no-any`.

### `no-signal-writes-in-rendering-context`

Reports a signal write that happens while Angular renders a template or the host bindings of a component. Angular throws NG0600 for it at run time, on the code path that happens to write, and no compiler diagnostic announces it, so a write behind a rarely rendered branch can reach production.

A rendering expression is one Angular evaluates to render: an interpolation, a property, attribute, class or style binding, the expression of `@if`, `@for`, `@switch` and the other blocks, a `@let`, a `track` expression and the `host` property bindings. The handler of an event binding, a host listener and the write half of a two-way binding are not rendering expressions: writing there is fine.

```ts
@Component({
	template: `
		<p>{{ label }}</p>
		<button (click)="count.set(0)">Reset</button>
	`,
	host: { "[class.touched]": "markTouched()" }
})
export class Counter {
	protected readonly count = signal(0);
	protected readonly reads = signal(0);
	protected readonly touched = signal(false);

	protected get label(): string {
		this.reads.update((reads) => reads + 1); // reported on `label` in the template

		return `Count: ${this.count()}`;
	}

	protected markTouched(): boolean {
		this.touched.set(true); // reported on `markTouched()` in the host binding

		return true;
	}
}
```

Two cases are reported, each on the template expression:

- The template calls `set` or `update` on a writable signal: `{{ counter.set(1) }}`. The message is `` `counter.set(…)` writes a signal in the template, which throws NG0600 at run time… ``.
- The template reads a getter or calls a method of the component whose own body makes such a call. The message names the write and the member: `` `label` is read while the template renders, and `reads.update(…)` in it writes a signal, which throws NG0600 at run time… ``.

Both end by saying to move the write to an event handler or an effect, or to derive the value with `computed()`. A signal is recognized by type, not by name: `set` or `update` must be declared in `@angular/core` and the receiver must be callable, so `WritableSignal`, `ModelSignal` and what `linkedSignal` returns are writes, and the `set` of a `Map` or of a store is not.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a write happens for only some of them, the message names those components.

Not reported:

- A write in an event handler, a host listener or a two-way binding.
- A write in a nested function of the getter or method: the callbacks of `effect`, `untracked`, `subscribe`, `setTimeout` or `then`.
- A write in an async method.
- A write in a pipe's `transform` or in a `computed()` callback, which throw the same error but are not judged.
- Anything of type `any`, and a getter or method declared outside the project's source files.

#### Limitations

- Only a write directly in the body of the getter or the method is found. A write behind another call, in a service or a store, is not followed, nor is a method held in a property such as `save = () => …`.
- A signal that a call gives, as in `{{ pick().set(1) }}`, is reported, but not one reached through a parenthesised receiver.

#### Overlap with `no-template-method-calls`

A call such as `{{ counter.set(1) }}` or `{{ markTouched() }}` in a rendering expression is also reported by `no-template-method-calls`, which says it is a method call. This rule is complete on its own and says why this particular call fails: the write throws NG0600. It also covers what that rule does not see: a getter read, which is not a call, and the `host` bindings of a component. Pipes are not judged. The two reports can appear together when both rules are enabled.

### `no-unwrapped-template-async-values`

Reports an `Observable` or a `Promise` that a component template uses where its value is meant, with nothing to unwrap it. The template then gets the object itself: it renders as `[object Object]`, makes a condition always true, or sets an element to an object. Angular's compiler rejects it only where the destination is typed, such as an input or the collection of a `@for`.

The type decides, not a `$` suffix. A value is an observable when it has a callable `subscribe` member (`Observable`, its subclasses, `Subject`, anything `Subscribable`) and a promise when it has a callable `then` member (`Promise`, `PromiseLike`). The result of a signal read is an expression like any other: `request()` with a `Signal<Promise<T>>` is a promise.

It is reported:

- in an interpolation, in text or in an attribute, and in a substitution of a template literal;
- as a condition: the expression of an `@if`, an `@else if` or a `when` trigger, the test of a ternary, the operand of `!` and the left operand of `&&` and `||`, when its type cannot be `null` or `undefined`;
- in a property, attribute, class or style binding of an element that Angular does not bind to an input of a directive or component, such as `[disabled]="busy$"` or `[class.busy]="busy$"`;
- as an operand of `+`, `-`, `*`, `/`, `%`, `**` and the relational operators.

```html
<!-- title$: Observable<string> -->
<h2>{{ title$ }}</h2>
<!-- `Observable<string>` is an observable, so the interpolation renders the object itself, such as `[object Object]`, not its value. Unwrap it before the template reads it, for example with a signal made by `toSignal()`. -->

<h2>{{ title() }}</h2>
<!-- accepted: title = toSignal(this.title$) -->
```

The message names the way out for each kind: a signal made by `toSignal()` for an observable, and resolving the promise in the component for a promise. The `async` pipe is another way, which [`no-async-pipe`](#no-async-pipe) advises against.

Not reported:

- The input of a pipe and the arguments of a pipe: a pipe may take a stream on purpose, and the type of what it gives is judged.
- The arguments of a call, a `@let` declaration, an event handler, a binding to an input of a directive or component (the compiler checks it against the input's type) and the collection of a `@for`.
- A condition on a type that may be `null` or `undefined`, such as `Observable<T> | undefined`: it tests whether the stream exists.
- Equality operators, which compare identity, and `??`.
- `any`, `unknown` and a type parameter without a constraint.

The rule is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates and host bindings in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and a value is async for only some of them, the message names those components.

#### Limitations

- A union is reported only when each of its types, `null` and `undefined` apart, is an observable, or each is a promise. `Order[] | Observable<Order[]>`, and a union of an observable and a promise, are not.

#### Overlap with other rules

`restrict-template-interpolation`, which reports any object in an interpolation, and [`strict-boolean-template-expressions`](#strict-boolean-template-expressions), which reports an always-truthy condition, report the same expressions. This rule gives the specific cause and what to do instead; each rule stays coherent when used alone.

### `no-missing-directive-imports`

Reports a static attribute that the selector of a directive or a component matches, while the component of the template does not import it. Angular compiles such a template without a diagnostic: the attribute stays a plain HTML attribute and the directive never runs, so a `routerLink` does not navigate and a validator validates nothing.

```ts
@Component({
	imports: [],
	selector: "app-nav",
	template: `<a routerLink="/orders">Orders</a>`
})
export class Nav {}
// `RouterLink` matches the attribute `routerLink`, but the component does not import it: the attribute
// stays a plain HTML attribute and the directive never runs. Add `RouterLink` to the component's `imports`.
```

The candidates are the directives and components that Angular's program knows and that a component can import: those of the project, and those of the packages a file of the program imports from, that are standalone or exported by an NgModule. For a directive that is not standalone, the message names the NgModules that export it, such as `FormsModule` for `NgModel`.

A selector matches as Angular matches it, on the element's name, its attributes and its bindings. The alternative of the selector that matches must require a static attribute of the element that can only be meant for a directive: one that Angular's DOM schema does not know for the element, and none of `class`, `style`, `role`, `ngProjectAs`, `i18n`, `i18n-*`, `data-*` and `aria-*`. The report is on that attribute, and names every directive that it makes match.

| Template                                    | Without `FormsModule` or `RouterLink` imported                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `<a routerLink="/orders">`                  | reported: `RouterLink`                                                               |
| `<input required ngModel>`                  | reported on `ngModel`: `NgModel`, `RequiredValidator` and the other forms directives |
| `<input required>`                          | accepted: `required` is a standard attribute of `<input>`                            |
| `<form>`                                    | accepted: `NgForm` matches the element name only                                     |
| `<p [appHighlight]="color">`, `<p *appTip>` | accepted: Angular reports them (NG8002, NG8116)                                      |

The rule warns by default, has no option and no fix. It is typed and configured like [`no-template-method-calls`](#no-template-method-calls): it lints inline templates in the component's `.ts` file and template files through `configs.templates`, with the same projects and limitations. When components share a template file and only some of them miss the import, the message names those components.

Not reported:

- A directive the component applies to the element: through its `imports`, an NgModule, its `deferredImports` or the `hostDirectives` of another directive.
- An attribute that a directive applied to the element already reads, by its selector or as an input: another library's directive with the same selector, or a component input of that name.
- The template of a component whose `schemas` contain `CUSTOM_ELEMENTS_SCHEMA` or `NO_ERRORS_SCHEMA`, or whose imports Angular cannot resolve in full.
- An element selector, a property binding, a structural directive and a control flow block: Angular reports them (NG8001, NG8002, NG8116, NG8103).

#### Limitations

- A package is known only once a file of the program imports from it. The directives of a package that no file imports from are not candidates.
- Angular's private API, a class or an NgModule whose name starts with `ɵ`, is not a candidate, and a directive of an NgModule that does not export it is not either.
- An event binding alone, such as `(appLongPress)="…"`, is not judged.

### `prefer-protected-template-members`

Reports a public member of a component, written with `public` or with no modifier, that the component's template or host bindings use and that nothing outside the class uses. The [Angular style guide](https://angular.dev/style-guide) asks for `protected` on members that only the template uses: they are not part of what parents, queries and tests reach. The compiler accepts any visibility.

```ts
@Component({
	selector: "app-cart",
	template: `
		<p>{{ total() }}</p>
		<button (click)="checkout()">Pay</button>
	`
})
export class Cart {
	readonly items = input.required<Item[]>();

	readonly total = computed(() => sum(this.items()));

	checkout(): void {}
}
// `total` and `checkout`: "Outside its class, only the component's template uses `total`: declare it `protected`,
// as the Angular style guide recommends for template members."
```

The template is the whole template of the component, inline or in its template file, with its `host` bindings and listeners, `track` expressions, `@let` declarations, event listeners and two-way bindings. A name the template declares itself, such as a `@let` or a `#ref`, is not the member of the same name. The rule lints the component's TypeScript file and reports on the member's name; it is not in `configs.templates`. It errors by default, has no option and no fix: a visibility change can break a file the program does not hold.

Not reported:

- Inputs, outputs, models and queries, declared with `input()`, `model()`, `output()`, `outputFromObservable()`, `viewChild()` and the other query functions, with their decorators, or listed in the `inputs`, `outputs` and `queries` of the decorator. `prefer-protected-outputs` decides the visibility of outputs.
- A decorated member, such as `@HostBinding` or `@HostListener`, a `static` member and an ES `#private` member.
- A member marked `override`, or whose name a class or an interface the component extends or implements declares, such as `ngOnInit` of `OnInit`.
- A member that a property access outside the class resolves to, in any file of the program: `cart().checkout()` after `viewChild(Cart)`, `inject(Cart).checkout()`, or `fixture.componentInstance.total` in a spec that the program holds. The files are read once per program.

#### Limitations

- Only components are judged, not directives.
- A use from another component's template, through a `#ref` or an `exportAs`, is not seen, and neither is a use from a file outside the program, such as a spec that another `tsconfig` compiles, or a destructuring of the component.
- A component that a library exports is used by consumers the program does not hold: turn the rule off for the public components of a library.

### `no-unused-component-members`

Reports a `private` or `protected` member of a component that nothing uses: not its class, not its template, inline or in a template file, and not its host bindings. Such a member can only be used there, and the rule reads all of it.

TypeScript cannot tell, because it does not see the template. With `noUnusedLocals`, it reports a `private` member that only the template reads, and never reports an unused `protected` member, the visibility the Angular style guide recommends for template members:

```ts
@Component({ selector: "app-x", template: `{{ secret }} {{ shown }}` })
export class X {
	private secret = 1; // TS6133, though the template reads it
	private unusedPrivate = 2; // TS6133
	protected shown = 3;
	protected unusedProtected = 4; // no diagnostic
}
```

This rule reports `unusedPrivate` and `unusedProtected`, on their name: "Nothing in its class, its template or its host bindings uses `unusedProtected`: remove it."

What the template uses is what Angular resolves its names to, with `track` expressions, `@let` declarations, event listeners and two-way bindings; a `@let` or a `#ref` named like a member is not the member. In the class, any identifier with the member's name outside the member's own declarations is a use, as is the string key of an element access such as `this["total"]`: a method that only calls itself is unused. A write is a use. Parameter properties are judged like fields. The rule lints the component's TypeScript file and is not in `configs.templates`. It errors by default, has no option and no fix.

Not judged, the whole class being skipped:

- A class that is `abstract`, or that a class of the program extends.
- A class that reads `this[key]` with a key that names no member statically.
- A component whose template Angular could not read in full: a syntax error, or a template file it could not find.

Not reported:

- Public members, which code outside the class may use: [`prefer-protected-template-members`](#prefer-protected-template-members) moves template-only members to `protected`, where this rule can judge them.
- Inputs, outputs, models and queries, decorated and `static` members, members marked `override` or whose name a type the class extends or implements declares, and the lifecycle hooks (`ngOnInit`, `ngOnChanges`, `ngDoCheck`, `ngAfterContentInit`, `ngAfterContentChecked`, `ngAfterViewInit`, `ngAfterViewChecked`, `ngOnDestroy`).
- A field kept for what its initializer starts: its type is the `EffectRef` of `effect()`, the `AfterRenderRef` of `afterNextRender()` and the other render hooks, or an RxJS `Subscription`.

#### Limitations

- Only components are judged, not directives.
- A member that is only written, or a signal that is only `set`, is used.
- A local variable or a parameter named like a member counts as a use of the member.
- A spec that reaches a protected member with `fixture.componentInstance["clear"]()` is not seen.
- ES `#private` members are left to ESLint's `no-unused-private-class-members`, and the unused names of a template to Angular's NG8112 and NG8113.
