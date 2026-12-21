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

| Rule                                | Recommended | Fix | Default | What it reports                                                                          |
| ----------------------------------- | ----------- | --- | ------- | ---------------------------------------------------------------------------------------- |
| `angular/no-template-method-calls`  | no          | no  | error   | A method call in a component template's bound expressions; signal reads are allowed      |
| `angular/ordered-computeds`         | yes         | yes | error   | A group of `computed()` fields that is not sorted by name                                |
| `angular/ordered-injections`        | yes         | yes | error   | A group of properties initialized with `inject()` that is not sorted by name             |
| `angular/ordered-inputs`            | yes         | yes | error   | A group of `input()` / `model()` fields that is not sorted by name                       |
| `angular/ordered-linked-signals`    | yes         | yes | error   | A group of `linkedSignal()` fields that is not sorted by name                            |
| `angular/ordered-outputs`           | yes         | yes | error   | A group of `output()` / `outputFromObservable()` fields that is not sorted by name       |
| `angular/ordered-queries`           | yes         | yes | error   | A group of `viewChild()` / `contentChildren()` and other query fields not sorted by name |
| `angular/ordered-signals`           | yes         | yes | error   | A group of `signal()` fields that is not sorted by name                                  |
| `angular/prefer-immutable-resource` | yes         | yes | error   | A `resource` / `rxResource` field, or a `ResourceRef` annotation, that is not `readonly` |
| `angular/prefer-protected-outputs`  | yes         | yes | error   | An `output()` field, or an `OutputEmitterRef` annotation, that is not `protected`        |
| `angular/sort-metadata-arrays`      | yes         | yes | error   | A metadata array of `@NgModule`, `@Component` or `@Directive` that is not sorted         |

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

The rule lints both kinds of files. In a component's `.ts` file, it checks the inline `template` and the `host` bindings of `@Component`. In an `.html` file, it checks the template against each component next to it that names it in `templateUrl`, and reports each call where the HTML writes it. Either way, it parses the template with `@angular/compiler`, then asks the TypeScript type checker for the type of each callee. A callee is a signal when its type carries Angular's `SIGNAL` brand, so `signal`, `input`, `input.required`, `model`, `computed`, `linkedSignal`, `toSignal`, a resource's `value` and any `Signal<T>` are allowed, including through a chain such as `user().name()` or `store.items()`.

It needs type information, so it runs only under ESLint with typescript-eslint and `parserOptions.projectService` (or `project`). Without it, or under Oxlint, it throws. It is not in `configs.recommended`. `configs.all` turns it on, so use `configs.all` only in a typed config. `@angular/compiler` is a peer dependency.

The `.html` files need their own config, with a template parser such as `@angular-eslint/template-parser`, and `configs.templates`. To type a template, the rule parses its component with `@typescript-eslint/parser`, an optional peer dependency that typescript-eslint installs. It uses the `parserOptions` of the `.html` config when they set `projectService` or `project`, so the component shares the program of the `.ts` files; otherwise, it uses the project service from the working directory.

```js
import angular from "@gabroberge/eslint-plugin-angular";
import angularEslint from "angular-eslint";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
	{
		files: ["**/*.ts"],
		extends: [angular.configs.all],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
		}
	},
	{
		files: ["**/*.html"],
		extends: [angularEslint.configs.templateAll, angular.configs.templates]
	}
);
```

What is not reported:

- Event bindings, such as `(click)="save()"`: calling a method is what a handler is for.
- A callee whose type is unknown. A callee of unknown type is never reported.
- `$any(x)`, and anything called on its result.
- `let-x` variables of an `ng-template`, whose type comes from the directive that renders it.
- A `#ref` that names a directive (`#form="ngForm"`) or sits on an element whose name has a dash, which may be a component. A `#ref` on a native element, such as `<input #box>`, is typed as that element. A component matched by an attribute selector on a native element is not detected.
- A `@for` collection that is not array-like, such as a `Set` or a `Map`: its items have no known type.
- Signal Forms fields: `form()` and `form.email()` return a `FieldState`, which reads reactive state.
- `@HostBinding` members, and the `host` of a `@Directive`. Pipe results.

Names the template declares take the type of what declares them: the value of a `@let`, the items of a `@for` collection, the condition of an `@if (…; as x)` and the native element of a `#ref`. So `item.label()` inside `@for (item of items(); …)` is reported when `label` is a method, and allowed when it is a signal. A local name that shadows a component member is not mistaken for it. Keyed reads are followed too: `items()[0].label()`.

Beyond the template, the rule checks the `track` expression of `@for` and the property bindings of the decorator's `host` object, such as `"[class.active]": "isActive()"`.

Methods on a non-signal value are reported, including `resource.hasValue()`, a `protected` method and a function-valued property.

A call in an inline template is reported at its position. When an escape sequence in the string shifts positions, it is reported on the whole template. A call in a `templateUrl` file is reported in that file. An inline template that angular-eslint's `processInlineTemplates` extracts is skipped, since the `.ts` file reports it.

The component of a template file is searched for in the template's directory only. A template file in another directory, such as `templateUrl: "../card.html"`, is checked from the component instead: its calls are reported on `templateUrl`, with the line and column in the HTML file.

A template file is typed against its components as saved on disk. ESLint's cache does not track the component either: after changing only the component, lint its templates without `--cache`, or edit them, to see the change. In an editor, an open template is checked again once it is edited or reopened.

The rule parses a template file's components outside typescript-eslint's single run, so ESLint's own lint of those components keeps their program. `TSESTREE_SINGLE_RUN=true` forces the single run on every parse: with it and `parserOptions.project`, a component linted after its template file is typed without its imports. Leave that variable unset, or use `projectService`.
