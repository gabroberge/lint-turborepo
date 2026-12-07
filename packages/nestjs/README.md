# @gabroberge/eslint-plugin-nestjs

Lint rules for NestJS applications. The plugin registers as `nestjs`.

## Install

```bash
npm install -D @gabroberge/eslint-plugin-nestjs
```

## Usage

### ESLint flat config

```js
import nestjs from "@gabroberge/eslint-plugin-nestjs";

export default [nestjs.configs.recommended];
```

### Oxlint

```json
{
	"jsPlugins": ["@gabroberge/eslint-plugin-nestjs"],
	"rules": {
		"nestjs/ordered-routes": "error"
	}
}
```

## Configs

| Config                | What it enables                                           |
| --------------------- | --------------------------------------------------------- |
| `configs.recommended` | Rules marked recommended, at each rule's default severity |
| `configs.all`         | Every rule, at each rule's default severity               |

## Rules

| Rule                                   | Recommended | Fix | Default | What it reports                                                                   |
| -------------------------------------- | ----------- | --- | ------- | --------------------------------------------------------------------------------- |
| `nestjs/ordered-routes`                | yes         | yes | error   | Controller handlers that are not ordered by HTTP method, then by path specificity |
| `nestjs/no-manual-field-instantiation` |             |     | error   | An instance field of a NestJS-managed class initialized with `new`                |

Default method order is `POST`, `GET`, `PATCH`, `PUT`, `DELETE`. Within a method, shorter paths come first, then static segments, then parameters, then wildcards, so a static route is not shadowed.

```js
{
	rules: {
		"nestjs/ordered-routes": ["error", { methodOrder: ["POST", "GET", "PATCH", "PUT", "DELETE"] }]
	}
}
```

`no-manual-field-instantiation` checks controllers, injectables, exception filters, gateways, resolvers, CQRS handlers and queue processors, recognized by a decorator that resolves to an import from its NestJS package. A local declaration that shadows the import does not count. Static fields, methods and constructors are not checked. `allowedClasses` lists class names that may still be instantiated, such as `Logger`. A name also matches a single-level namespace member, so `Logger` allows `new nest.Logger()`.

```js
{
	rules: {
		"nestjs/no-manual-field-instantiation": ["error", { allowedClasses: ["Logger"] }]
	}
}
```
