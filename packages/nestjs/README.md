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

| Rule                                   | Recommended | Fix        | Default | What it reports                                                                   |
| -------------------------------------- | ----------- | ---------- | ------- | --------------------------------------------------------------------------------- |
| `nestjs/ordered-routes`                | yes         | yes        | error   | Controller handlers that are not ordered by HTTP method, then by path specificity |
| `nestjs/no-manual-field-instantiation` |             |            | error   | An instance field of a NestJS-managed class initialized with `new`                |
| `nestjs/no-type-only-injection`        | yes         | suggestion | error   | A constructor parameter or `@Inject()` property typed by a type-only import       |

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

### `nestjs/no-type-only-injection`

Nest reads the injection token of a constructor parameter from the `design:paramtypes` metadata TypeScript emits. A class imported with `import type { X }` or `import { type X }` does not exist at runtime: `tsc` (6.0, `experimentalDecorators` and `emitDecoratorMetadata`) emits `Function` in its place, for a constructor parameter and for a decorated property alike. With `@nestjs/core` 12, startup then fails without naming the class that was meant:

```
Nest can't resolve dependencies of the UsersFacade (?). Please make sure that the argument Function at index [0] is available in the AppModule module.
```

```ts
import { Injectable } from "@nestjs/common";

import type { UsersService } from "./users.service";

@Injectable()
export class UsersFacade {
	constructor(private readonly users: UsersService) {}
}
```

The rule checks the same classes as `no-manual-field-instantiation`. It reports a constructor parameter, or a property decorated with `@Inject()` without an argument, whose type is a name imported type-only: the name alone, with type arguments (`Repository<User>`), or through a type-only namespace import. `@Optional()` changes nothing.

Nothing is reported when a decorator names the token: `@Inject(token)` with any argument, or a decorator other than `@Inject` and `@Optional` of `@nestjs/common`, such as `@InjectRepository(User)`, which is assumed to supply one.

```ts
constructor(@Inject(USERS_PORT) private readonly users: UsersPort) {}
```

The suggestion removes the `type` keyword of the import and keeps the other specifiers of an `import type` declaration type-only. It is not an autofix, since the import may be type-only on purpose to break an import cycle.

Limitations:

- The tsconfig is not read. A project without `emitDecoratorMetadata` is reported all the same.
- A union, an array or a local alias around the type-only import is not reported.
- `Module` classes, and classes registered as providers without a decorator, are not checked.
- The emitted metadata was checked with `tsc` only, not with SWC or Bun.
