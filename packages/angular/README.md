# @gabroberge/eslint-plugin-angular

Lint rules that keep Angular resources immutable, outputs protected and metadata arrays sorted. The plugin registers as `angular`.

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

## Rules

| Rule                                | Recommended | Fix | Default | What it reports                                                                          |
| ----------------------------------- | ----------- | --- | ------- | ---------------------------------------------------------------------------------------- |
| `angular/prefer-immutable-resource` | yes         | yes | error   | A `resource` / `rxResource` field, or a `ResourceRef` annotation, that is not `readonly` |
| `angular/prefer-protected-outputs`  | yes         | yes | error   | An `output()` field, or an `OutputEmitterRef` annotation, that is not `protected`        |
| `angular/sort-metadata-arrays`      | yes         | yes | error   | A metadata array of `@NgModule`, `@Component` or `@Directive` that is not sorted         |

`prefer-immutable-resource` only recognizes a direct `resource` / `rxResource` / `ResourceRef` identifier. Autofix inserts `readonly` before the property name.

`prefer-protected-outputs` only recognizes a direct `output` / `OutputEmitterRef` identifier. Autofix rewrites `public` / `private` to `protected`, or inserts `protected` when no accessibility keyword is present.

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
