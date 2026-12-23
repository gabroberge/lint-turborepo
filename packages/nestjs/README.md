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

### The TypeScript program

A rule that reads a TypeScript project takes the program of the linter when it built one for the file: `parserServices.program`, as typed linting with typescript-eslint gives it. Without one, as under Oxlint, the plugin builds the program itself, the way each rule describes.

### Rslint

Experimental. Rslint 0.11 runs the plugin as an ESLint plugin and gives it its program. `nestjs/ordered-routes` throws there and must be left off: the `create` that `eslintCompatPlugin` of `@oxlint/plugins` derives from a `createOnce` rule does not find the file context in the one Rslint passes ([oxc-project/oxc#32149](https://github.com/oxc-project/oxc/issues/32149)).

## Configs

| Config                | What it enables                                           |
| --------------------- | --------------------------------------------------------- |
| `configs.recommended` | Rules marked recommended, at each rule's default severity |
| `configs.all`         | Every rule, at each rule's default severity               |

## Rules

| Rule                                        | Recommended | Fix        | Default | What it reports                                                                   |
| ------------------------------------------- | ----------- | ---------- | ------- | --------------------------------------------------------------------------------- |
| `nestjs/ordered-routes`                     | yes         | yes        | error   | Controller handlers that are not ordered by HTTP method, then by path specificity |
| `nestjs/no-manual-field-instantiation`      |             |            | error   | An instance field of a NestJS-managed class initialized with `new`                |
| `nestjs/no-type-only-injection`             | yes         | suggestion | error   | A constructor parameter or `@Inject()` property typed by a type-only import       |
| `nestjs/no-unknown-route-param`             | yes         |            | error   | `@Param("name")` when no route of the handler declares `name`                     |
| `nestjs/no-res-without-passthrough`         | yes         | suggestion | error   | A value returned by a handler that injects `@Res()` without `passthrough`         |
| `nestjs/no-request-scoped-lifecycle-hooks`  | yes         |            | error   | A lifecycle hook on a request-scoped class, which Nest never calls                |
| `nestjs/no-duplicate-routes`                | yes         |            | error   | A handler whose route an earlier handler of the same controller already answers   |
| `nestjs/no-duplicate-decorators`            | yes         |            | error   | A decorator that stores one value applied more than once on the same target       |
| `nestjs/no-redundant-inject`                |             | suggestion | warn    | `@Inject(X)` on a constructor parameter whose type is already `X`                 |
| `nestjs/no-duplicate-provider-token`        | yes         |            | error   | A provider whose token an earlier provider of the same array already registers    |
| `nestjs/no-mismatched-factory-inject`       | yes         |            | error   | A factory provider whose parameters and `inject` tokens do not match by position  |
| `nestjs/no-app-token-lookup`                | yes         |            | error   | `APP_GUARD` and the other global enhancer tokens injected or looked up            |
| `nestjs/no-forward-ref`                     |             |            | warn    | A call of `forwardRef()`, which is meant for circular dependencies                |
| `nestjs/no-unwrapped-forward-ref-type`      |             |            | error   | A `forwardRef()` injection typed as the imported class it defers                  |
| `nestjs/require-testing-module-close`       |             |            | warn    | A compiled testing module that the file never closes                              |
| `nestjs/require-uploaded-file-validation`   |             |            | warn    | An uploaded file without a declared size limit or, on request, type validation    |
| `nestjs/require-route-guard`                |             |            | warn    | An HTTP handler that neither its controller nor its application guards            |
| `nestjs/no-unregistered-provider-exports`   | yes         |            | error   | An entry of `exports` that the module neither provides nor imports                |
| `nestjs/no-uninjectable-parameter`          | yes         |            | error   | A constructor parameter or `@Inject()` property whose type emits no class         |
| `nestjs/prefer-no-content-response`         |             |            | warn    | An HTTP handler that returns nothing and declares no status                       |
| `nestjs/require-injectable-decorator`       | yes         | suggestion | error   | A class Nest instantiates that has constructor parameters and no decorator        |
| `nestjs/no-unprovided-injectable`           |             |            | error   | A provider or a controller that no module of its application registers            |
| `nestjs/no-misplaced-module-metadata`       | yes         | suggestion | error   | A class in an array of `@Module()` that takes another kind of class               |
| `nestjs/no-multiple-provider-registrations` |             |            | warn    | A class in the `providers` of several modules                                     |
| `nestjs/no-request-scope-in-singleton-host` | yes         |            | error   | A Passport strategy or a class with scheduled methods that is request-scoped      |
| `nestjs/require-shutdown-hooks`             |             | suggestion | warn    | An application that starts listening without a shutdown strategy for signals      |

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

### `nestjs/no-unknown-route-param`

`@Param("name")` reads a parameter of the route. When no path declares `name`, Nest passes `undefined`: a pipe such as `ParseIntPipe` then rejects every request, and without a pipe the handler runs with `undefined`.

```ts
@Controller("users")
export class UsersController {
	@Get(":id")
	find(@Param("userId") userId: string) {}
}
```

```
`userId` is not a parameter of `users/:id`, so this is always `undefined`. The route parameters are: `id`.
```

The rule checks the HTTP handlers of a `@Controller` class. The name is the first argument of `@Param` when it is a string, written in place or held by a constant of the file, with or without pipes after it. It is looked up in every controller prefix, in the string, array and object forms of `@Controller`, and in every path of every HTTP method decorator of the handler. A name that one of them declares is accepted: a handler with several paths may read a parameter only some of them have.

Recognized parameters are `:id`, `:id?`, `:id(\\d+)`, `{:id}`, `:"quoted-name"`, and the named wildcards `*splat` and `{*splat}`.

A name written with its colon has its own message, whatever the paths are:

```ts
@Get(":id")
find(@Param(":id") id: string) {}
```

```
`@Param()` takes the parameter name without the colon: `id`.
```

Nothing is reported for `@Param()` without a name, nor when a prefix or a path of the handler cannot be read from the file (an imported constant, an enum member, a template literal with such an expression) or has a wildcard without a name (`*`, `(.*)`), which each HTTP adapter names its own way.

Limitations:

- Only the controller file is read. A parameter that comes from a prefix set elsewhere, with `RouterModule.register()` or `setGlobalPrefix()`, is reported as unknown. List such names in `ignoredParams`.
- Handlers inherited from a base class are not checked.

```ts
RouterModule.register([{ path: "orgs/:orgId", module: UsersModule }]);
```

```js
{
	rules: {
		"nestjs/no-unknown-route-param": ["error", { ignoredParams: ["orgId"] }]
	}
}
```

### `nestjs/no-res-without-passthrough`

Injecting the response with `@Res()` or `@Response()`, or `next` with `@Next()`, leaves the handler to send the response itself: Nest no longer sends what the handler returns, and interceptors do not see that value. With NestJS 12.7 on Express, a handler that returns a value and sends nothing leaves the request without a response.

```ts
@Get()
findAll(@Res() res: Response) {
	res.setHeader("Cache-Control", "no-store");

	return this.users.findAll();
}
```

```
`@Res()` without `passthrough` turns off Nest's response handling, so Nest ignores the value this handler returns. Use `@Res({ passthrough: true })` to have Nest send it, or send the response with `res`.
```

The rule checks the HTTP handlers of a `@Controller` class and reports each value a handler returns, a value returned from one branch included. `{ passthrough: true }` on one `@Res()` or `@Response()` holds for the whole handler, `@Next()` included.

Nothing is reported for:

- a bare `return`, and the returns of a nested function;
- a returned call that starts from an injected parameter, awaited or not: `return res.sendFile(path)`, `return res.status(200).json(body)`, `return next()`;
- options that cannot be read from the decorator: a variable, a spread, a computed key, a `passthrough` that is not `true` or `false`.

The suggestion sets `passthrough: true` on the `@Res()` or `@Response()`. It is not an autofix, since the handler may also send the response itself. A handler that injects `@Next()` alone has its own message and no suggestion.

Limitations:

- A response sent through another name, such as `const reply = res` or a helper that takes `res`, is not followed: `return send(res, users)` is reported.
- Whether a handler that returns nothing sends a response is not checked.
- Handlers inherited from a base class are not checked.

### `nestjs/no-request-scoped-lifecycle-hooks`

Nest creates a request-scoped class per request, outside the application lifecycle, and does not call lifecycle hooks on it. With NestJS 12.7, `onModuleInit` of a `Scope.REQUEST` provider was never called. A connection opened in `onModuleInit` or released in `onModuleDestroy` of such a class is dead code.

```ts
@Injectable({ scope: Scope.REQUEST })
export class TenantConnection implements OnModuleInit {
	async onModuleInit() {
		await this.connect();
	}
}
```

```
Nest does not call `onModuleInit` on a request-scoped class. Move this work to the constructor or to a singleton provider.
```

The rule checks a class whose own `@Injectable` or `@Controller` of `@nestjs/common` sets `scope: Scope.REQUEST`, with `durable: true` or not, and reports each method named `onModuleInit`, `onApplicationBootstrap`, `onModuleDestroy`, `beforeApplicationShutdown` or `onApplicationShutdown`, with or without the `implements` clause.

Nothing is reported for the default and transient scopes, nor for a scope that cannot be read from the decorator: a variable, a spread, a computed key.

Limitations:

- A class that becomes request-scoped because it injects a request-scoped provider, or through the `scope` of a provider definition, is not seen.
- A hook inherited from a base class, or declared as a property that holds a function, is not seen.

### `nestjs/no-duplicate-routes`

Two handlers of a controller with the same HTTP method, path and version both register, and the first one answers every request. With NestJS 12.7 on Express, every request to two `@Get("dup")` handlers reached the first.

```ts
@Controller("users")
export class UsersController {
	@Get(":id")
	find() {}

	@Get(":id")
	findWithOrders() {}
}
```

```
`GET users/:id` is already handled by `find`, declared earlier, so it never reaches this handler.
```

The rule checks the HTTP handlers of a `@Controller` class and reports a handler once, at the decorator of its first route that an earlier handler answers. Paths are compared without their leading and trailing slashes, and without the names of their parameters and wildcards: `@Get()` and `@Get("/")` are the same route, and so are `@Get(":id")` and `@Get(":userId")`. One common path of a path array is enough, and so is one common version of `@Version(["1", "2"])`. The version is the handler's `@Version`, otherwise the controller's.

Nothing is reported for:

- handlers that differ by HTTP method or by version, a versioned handler against an unversioned one included;
- `@All()` against a specific method, which `nestjs/ordered-routes` orders;
- a path that cannot be read from the file (an imported constant, an enum member), and a handler whose version cannot be read (`VERSION_NEUTRAL`, a variable, a `@Controller(options)` whose argument is a variable and may hold a version);
- a route repeated on one handler.

Limitations:

- Routes of different controllers are not compared. `routeConflictPolicy` of NestJS 12 reports those when the application starts.
- Handlers inherited from a base class are not checked.
- Paths with a pattern, such as `:id(\\d+)`, are compared with their parameter names.
- Paths are compared with their letter case, though Express ignores it by default.
- With several controller prefixes, the message names the route under the first one.

### `nestjs/no-duplicate-decorators`

Some NestJS decorators store one value, so applying one twice on the same target silently drops the other. Decorators run from the last to the first, so the one written first wins. With NestJS 12.7, `@Controller("a") @Controller("b")` gives the path `a`, `@HttpCode(201) @HttpCode(202)` gives 201, and a handler under `@Get("both") @Post("both")` answers `GET` only.

```ts
@HttpCode(200)
@HttpCode(204)
remove() {}
```

```
`@HttpCode()` is applied more than once on `remove` and only the first one counts.
```

The rule reports the second and later applications on a class, a method, a property or a parameter. It checks `Catch`, `Controller`, `Global`, `HttpCode`, `Injectable`, `Module`, `Redirect`, `Render`, `Sse` and `Version`, each bound to its `@nestjs/common` import, an alias or a namespace import included. The HTTP method decorators are one group: `@Get()` twice is reported, with a hint to pass the paths as an array, and so is `@Get()` with `@Post()`.

Nothing is reported for decorators that accumulate, such as `@UseGuards`, `@UseInterceptors`, `@UsePipes`, `@UseFilters`, `@Header` and `@SetMetadata`, for a local decorator named like a checked one, nor for two different decorators such as `@Injectable()` with `@Controller()`.

`additionalDecorators` adds names to the list, for decorators that cannot be recognized by their import, such as those made with `Reflector.createDecorator` or `DiscoveryService.createDecorator`. A name matches the decorator as it is written, `Roles` for `@Roles()` and for `@decorators.Roles()`. Which application wins depends on the decorator, so the message does not say.

```js
{
	rules: {
		"nestjs/no-duplicate-decorators": ["error", { additionalDecorators: ["Roles"] }]
	}
}
```

Limitations:

- `@Module()` stores each property of its argument apart: the first one wins for the properties both declare, and the others are kept.
- `@Sse()` with an HTTP method decorator is not reported.
- A decorator applied through `applyDecorators` or a local factory is not seen.
- Accessor properties (`accessor`) are not checked.

### `nestjs/no-redundant-inject`

On a constructor parameter, `@Inject(UsersService) users: UsersService` names the token Nest already reads from the parameter's type. It does no harm, but it hides the parameters whose `@Inject()` carries a custom token or a `forwardRef`.

```ts
constructor(@Inject(UsersService) private readonly users: UsersService) {}
```

```
`@Inject(UsersService)` repeats the parameter's type, which Nest already uses as the token when decorator metadata is emitted.
```

The rule checks the constructor of every class that has a decorator. It reports `@Inject(X)`, bound to its `@nestjs/common` import, when the parameter's type is the same name, alone or with type arguments (`@Inject(Repository) repository: Repository<User>`).

Nothing is reported for a property, where `@Inject()` is required, for a token that differs from the type, for `forwardRef`, nor when the file declares the name as something other than a class value: a type-only import, or an interface beside a constant of the same name.

```ts
constructor(
	@Inject(USERS_PORT) private readonly port: UsersPort,
	@Inject(forwardRef(() => OrdersService)) private readonly orders: OrdersService
) {}
```

A build without `emitDecoratorMetadata`, such as esbuild, or SWC without decorator metadata, needs every `@Inject()`. The rule does not read the compiler options, so it is not in `recommended` and has no autofix. The suggestion removes the decorator, and the `Inject` import when the decorator was its last use. It is offered when the type is a value import or a class declared in the file, not for a name the file does not declare.

Limitations:

- A value import that its module declares as both an interface and a constant, a common way to name a port, is reported although its `@Inject()` is needed.
- A token written as a namespace member, `@Inject(services.UsersService)`, is not reported.
- An undecorated class is not checked: TypeScript emits its parameter types only while a parameter is decorated.
- With two reports in one file, each suggestion keeps the `Inject` import, which the other decorator still uses.

### `nestjs/no-duplicate-provider-token`

Two providers of one module with the same token do not conflict: the last one replaces the others without a word. With NestJS 12.7, after `{ provide: "T", useClass: A }` then `{ provide: "T", useClass: B }`, `app.get("T")` is a `B`.

```ts
@Module({
	providers: [
		{ provide: CACHE, useClass: MemoryCache },
		{ provide: CACHE, useClass: RedisCache }
	]
})
export class CacheModule {}
```

```
`CACHE` is already provided on line 3. Nest keeps the last definition of a token and ignores the others: remove one of them.
```

The rule checks the `providers` array of `@Module` and the one of each object a static method of the module class returns for it. It reports the token of a provider when an earlier entry of the same array registers it, and names the line of the first such entry. A class written by name is its own token, so `[UsersService, { provide: UsersService, useClass: CachedUsersService }]` is reported.

Tokens are compared by what they are bound to, never by their spelling: one import under two aliases is one token, the same name imported from two modules is two, a string written as a literal and through a `const` is one, and two `Symbol("x")` constants are two.

Nothing is reported for:

- a token whose identity is not certain: a member of an object or an enum, a call, a default import;
- several providers under `APP_GUARD`, `APP_PIPE`, `APP_FILTER` or `APP_INTERCEPTOR` imported from `@nestjs/core`, an alias or a namespace import included, since Nest registers each of them. A local constant with one of those names is an ordinary token;
- a provider that may repeat one a spread brings, such as `[...baseProviders, { provide: CACHE, useClass: RedisCache }]`;
- `Test.createTestingModule({ providers })`.

Limitations:

- Each array is checked on its own: the providers of `@Module` are not compared with those a static method returns, nor those of two modules with each other.
- Providers written through a variable, or in an array built outside the decorator, are not read.

### `nestjs/no-mismatched-factory-inject`

A factory provider receives the providers listed in `inject`, by position. With NestJS 12.7, a parameter without a token is `undefined`, with no error, and a token without a parameter is still resolved, so the application fails at startup when it is not available, for a value the factory never uses. TypeScript reports neither, since `useFactory` is typed `(...args: any[]) => any`.

```ts
@Module({
	providers: [
		{
			provide: MAILER,
			useFactory: (config: ConfigService, logger: Logger) => new Mailer(config, logger),
			inject: [ConfigService]
		},
		{
			provide: CLOCK,
			useFactory: (config: ConfigService) => new Clock(config),
			inject: [ConfigService, Logger]
		}
	]
})
export class MailerModule {}
```

```
`logger` has no token in `inject`, so the factory receives `undefined`. Add its token at index 1.
`Logger`, at index 1 of `inject`, is resolved for this factory, which has no parameter to receive it. Remove it from `inject`.
```

The rule checks a provider object with `provide` and a `useFactory` written in place as an arrow function or a function expression. It finds the object in the `providers` array of `@Module`, in the one of each object a static method of the module class returns for it, and in a variable annotated `Provider`, `FactoryProvider` or an array of one of them:

```ts
export const mailerProvider: FactoryProvider = {
	provide: MAILER,
	useFactory: (config: ConfigService) => new Mailer(config)
};
```

A provider without `inject` has an empty list, and `{ token: Logger, optional: true }` is one position. A parameter that is destructured is reported as `This parameter`.

Nothing is reported for:

- a parameter with a default value, which applies when Nest passes `undefined`;
- a factory with a rest parameter, such as `(...queues: Queue[]) => queues`;
- a factory defined elsewhere, such as `useFactory: createMailer`;
- an `inject` that is not an array literal, or that has a spread;
- an object without both `provide` and `useFactory`, whatever its annotation.

Limitations:

- Whether each token matches the type of its parameter is not checked.
- `Provider` and `FactoryProvider` are recognized by name, wherever they are declared.
- A provider object written anywhere else is not checked: an argument of `Test.createTestingModule`, the value a function returns, an array in a variable without an annotation.

### `nestjs/no-app-token-lookup`

`APP_GUARD`, `APP_PIPE`, `APP_FILTER` and `APP_INTERCEPTOR` register global enhancers. A provider registered under one of them cannot be retrieved. With NestJS 12.7, `app.get(APP_GUARD)` throws `UnknownElementException`, and injecting the token fails at startup with `Nest can't resolve dependencies`. TypeScript reports neither.

```ts
const guard = app.get(APP_GUARD);

@Injectable()
export class AuditService {
	constructor(@Inject(APP_INTERCEPTOR) private readonly interceptor: NestInterceptor) {}
}
```

```
`APP_GUARD` registers a global guard and cannot be looked up. Register the guard under its own token as well, with `useExisting`, and look that token up.
`APP_INTERCEPTOR` registers a global interceptor and cannot be injected. Register the interceptor under its own token as well, with `useExisting`, and inject that token.
```

Register the enhancer under its own token, and retrieve that one:

```ts
@Module({
	providers: [RolesGuard, { provide: APP_GUARD, useExisting: RolesGuard }]
})
export class AppModule {}

const guard = app.get(RolesGuard);
```

The token must be bound to its import from `@nestjs/core`, an alias or a namespace import included. A local constant named `APP_GUARD` is an ordinary token. It is reported in three places:

- the argument of `@Inject()`, bound to `@nestjs/common`;
- an element of the `inject` array of a provider object that has `provide` and `useFactory`, `{ token: APP_GUARD, optional: true }` and `forwardRef(() => APP_GUARD)` included;
- the first argument of `get()` or `resolve()`, whatever the options that follow, when the file shows that the receiver is a Nest container.

A receiver is a Nest container when it is:

- a variable, a parameter or a `this` field, a parameter property included, annotated `ModuleRef`, `INestApplication`, `INestApplicationContext`, `INestMicroservice`, `NestExpressApplication`, `NestFastifyApplication` or `TestingModule`, bound to its import from a NestJS package;
- a call to `NestFactory.create()`, `NestFactory.createApplicationContext()` or `NestFactory.createMicroservice()`, or `Test.createTestingModule(…)` followed by `compile()`, with overrides in between or not;
- `createNestApplication()` or `select()` called on a container;
- a `const` initialized with one of those calls, with or without `await`.

```ts
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication();

app.select(AppModule).get(APP_PIPE);
```

Nothing is reported for the token as the `provide` of a provider, nor for a `get()` on anything else, such as a `Map` keyed by these tokens.

Limitations:

- The rule does not use type information. A lookup is missed when the file does not show what the receiver is: a variable assigned from a helper, a `let` without an annotation, an annotation that is a union such as `ModuleRef | undefined`, a container reached through another object.
- `@Inject(forwardRef(() => APP_GUARD))` is not reported.
- The `inject` of a provider object with a spread or a computed key is not read.

### `nestjs/no-forward-ref`

`forwardRef()` makes a circular dependency between two providers or two modules resolvable. The NestJS documentation lists what it costs: the order of instantiation becomes indeterminate, and with request-scoped providers a dependency can be `undefined`. This rule is for teams that would rather remove the cycle. It reports every call of `forwardRef` bound to its import from `@nestjs/common`, an alias or a namespace import included.

```ts
constructor(@Inject(forwardRef(() => OrdersService)) private readonly orders: OrdersService) {}
```

```
Avoid `forwardRef()`: it is meant for circular dependencies, which are better removed, for example by moving the shared logic to a third provider. If `OrdersService` is not part of a cycle, inject it directly.
```

```ts
@Module({ imports: [forwardRef(() => OrdersModule)] })
export class UsersModule {}
```

```
Avoid `forwardRef()`: it is meant for circular imports between modules, which are better removed. If `OrdersModule` is not part of a cycle, import it directly.
```

The rule does not look for a cycle and its messages do not claim one: a `forwardRef()` can be left over after the cycle it served was removed. A cycle that must stay is silenced with a disable comment that says why.

The message depends on where the call is written. An element of an `imports` array gets the message for modules. The argument of `@Inject()`, bound to `@nestjs/common`, and an element of an `inject` array get the message for dependencies. Both name the target when the callback only returns a plain name. Anywhere else, such as `exports` or a variable, the call gets the message for dependencies without its last sentence.

A function named `forwardRef` that the file declares, or imports from another package, is not reported.

The rule is a warning outside `recommended`, has no option and no fix.

### `nestjs/no-unwrapped-forward-ref-type`

`@Inject(forwardRef(() => ProfileService))` defers the token, but the type written beside it is still emitted as `design:paramtypes` or `design:type` metadata, which is read when the class is defined. When two files import each other, the one evaluated first reads the other's class before it is initialized, and the application fails to load:

```ts
import { ProfileService } from "./profile.service";

@Injectable()
export class UsersService {
	constructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: ProfileService) {}
}
```

```
ReferenceError: Cannot access 'ProfileService' before initialization
```

The rule reports the type:

```
The type `ProfileService` is emitted as decorator metadata and can be read before its module has initialized, in an ES module build or one compiled with SWC. Wrap it in a type alias, `WrapperType<ProfileService>`, so that only the `forwardRef()` refers to the class.
```

A type alias keeps the class out of the metadata, which then holds `Object`:

```ts
type WrapperType<T> = T;

constructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: WrapperType<ProfileService>) {}
```

The rule checks the constructor parameters and the properties of every class. It reports a type when `Inject` and `forwardRef` are bound to their `@nestjs/common` imports, the callback only returns a plain name, the annotation is that name, alone or with type arguments, and the name is a value import. Any other annotation is accepted: a wrapper alias, `Relation<X>`, an interface, a type-only import.

Whether the application fails depends on its build, which the rule cannot see. Compiled with `tsc`, an ES module build fails and a CommonJS build starts. Compiled with SWC, both fail. This is why the rule is an error outside `recommended`. It has no option and no fix, since the wrapper type has to be declared somewhere.

Limitations:

- Both sides of a cycle are reported, though only the file evaluated first fails.
- A class declared in the same file is not reported.
- A type written as a namespace member (`services.ProfileService`) is not reported.

### `nestjs/require-testing-module-close`

A testing module that is never closed keeps what its providers opened, such as database connections, timers and message consumers, and its shutdown hooks never run. The test run may then not exit, or exhaust a connection pool across spec files.

```ts
describe("UsersService", () => {
	let moduleRef: TestingModule;

	beforeEach(async () => {
		moduleRef = await Test.createTestingModule({ providers: [UsersService] }).compile();
	});

	it("finds a user", () => {});
});
```

```
This testing module is never closed, so its providers keep their connections and timers. Call `moduleRef.close()` in `afterEach`.
```

The rule reports `Test.createTestingModule(…).compile()`, `Test` bound to its import from `@nestjs/testing`, when the file has no `close()` for it. The builder may carry overrides or be held in a `const`. The result is followed through the variables that hold it, wherever the file reads them, so a module assigned in one hook and closed in another is accepted. The application that `createNestApplication()` or `createNestMicroservice()` gives is followed too, with or without `init()`, and closing it closes the module:

```ts
let app: INestApplication;

beforeAll(async () => {
	const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

	app = moduleRef.createNestApplication();
	await app.init();
});

afterAll(async () => {
	await app.close();
});
```

A module created in `beforeEach` whose every close is in `afterAll` has its own message, since all instances but the last stay open:

```
This testing module is created before each test and closed only in `afterAll`, so every instance but the last stays open. Call `moduleRef.close()` in `afterEach`.
```

Nothing is reported once the module or its application leaves what the rule can follow: returned by the function that creates it, passed to another function, stored in a property or a destructured name, handled with `then()`, or used in any expression other than a member access.

`createAliases` lists the names of functions and methods whose result has to be closed like a compiled module. `closeAliases` lists the names that close one, besides `close`: as a method called on it, or as a function or method that receives it.

```js
{
	rules: {
		"nestjs/require-testing-module-close": [
			"warn",
			{ createAliases: ["createTestApp"], closeAliases: ["closeTestApp"] }
		]
	}
}
```

The rule is a warning outside `recommended` and has no fix.

Limitations:

- A module with nothing to close, such as one with value providers only, is reported like any other.
- The rule checks that a close is written, not that it runs. Apart from `beforeEach` with `afterAll`, where the creation and the close are written is not compared.
- A builder held in a `let`, a parameter or a property is not recognized, and neither is a module created by a helper that `createAliases` does not list.

### `nestjs/require-uploaded-file-validation`

`@UploadedFile()` hands the handler whatever the client sent. Three protections exist, and they are not interchangeable:

| Protection      | Where it is declared                                                                 | What it does                                                         |
| --------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Reception limit | `limits.fileSize` in the options of the Multer interceptor                           | Multer stops the upload when the limit is passed                     |
| Size validation | `MaxFileSizeValidator` in a `ParseFilePipe`, or `addMaxSizeValidator()` on a builder | Rejects the request once the file has been received in full          |
| Type validation | `FileTypeValidator`, or `addFileTypeValidator()`                                     | Rejects the request after reception, by what that validator inspects |

Nothing requires any of them, and a `ParseFilePipe` without validators accepts every file.

```ts
@Post("avatar")
@UseInterceptors(FileInterceptor("file"))
upload(@UploadedFile() file: Express.Multer.File) {}
```

```
No size limit is declared for this uploaded file. Set `limits.fileSize` on the interceptor to bound what is received, or add a `MaxFileSizeValidator` to reject it after reception.
```

The rule checks the parameters decorated with `@UploadedFile()` or `@UploadedFiles()` in the HTTP handlers of a `@Controller` class, and reports on the decorator each protection it requires and does not find. It checks that a protection is declared. It does not check that a limit is sensible or what a validator inspects, and a file that passes the rule is not thereby safe to store or serve. In particular, depending on the NestJS version and its options, `FileTypeValidator` may rely on the MIME type the client declares; the rule does not look into it.

A size protection is always required:

- with `sizeLimit: "any"`, the default, a reception limit or a size validation satisfies it;
- with `sizeLimit: "reception"`, only the reception limit does. A handler that has a size validator alone is reported with its own message:

```
`MaxFileSizeValidator` rejects this file only after it has been received in full. Set `limits.fileSize` on the interceptor to bound what is received.
```

`requireTypeValidation: true` also requires a type validation, reported separately, so one parameter can get both reports:

```
No type validation is declared for this uploaded file. Add a `FileTypeValidator` to a `ParseFilePipe`.
```

The reception limit is read from `FileInterceptor()`, `FilesInterceptor()`, `FileFieldsInterceptor()` and `AnyFilesInterceptor()` of `@nestjs/platform-express`, applied with `@UseInterceptors()` on the handler or on its class. The options of `FilesInterceptor()` are its third argument; the maximum count is not a size limit. The validations are read from the pipes given to the decorator, after the file key if there is one: the `validators` array of `new ParseFilePipe()`, and a chain written on `new ParseFilePipeBuilder()`.

A protection that may be there through something the file does not show counts as present, and nothing is reported for it:

- interceptor options, `limits`, pipe options or `validators` held by a variable, returned by a call, or with a spread;
- a pipe that is a variable, an imported name or the result of a call, and a builder held by a variable;
- when no Multer interceptor is found on the handler or its class: a decorator that is not imported from a NestJS package, which may apply one, an interceptor given by a name or a call, and a controller that extends a base class, whose interceptors it inherits.

`validationPipes` lists the names of custom pipe and validator classes, and `validationDecorators` the names of parameter decorators that wrap `@UploadedFile()` with a pipe. A listed name counts as a size and a type validation, since the rule cannot tell which it does. It never counts as a reception limit. A pipe or validator created with `new` from a class that is not listed counts for nothing.

```js
{
	rules: {
		"nestjs/require-uploaded-file-validation": [
			"warn",
			{
				sizeLimit: "reception",
				requireTypeValidation: true,
				validationPipes: ["ImagePipe"],
				validationDecorators: ["UploadedImage"]
			}
		]
	}
}
```

The rule is a warning outside `recommended` and has no fix.

Limitations:

- Limits set once in `MulterModule.register()`, or by an interceptor applied globally, are not seen from the handler. A project that relies on them leaves the rule off.
- A `fileFilter` in the Multer options is not read as a type validation.
- Handlers inherited from a base class are not checked.
- Uploads on Fastify use other packages and are not covered.

### `nestjs/require-route-guard`

In an application that guards its routes one by one with `@UseGuards()`, a handler written without a guard is public, and nothing says so.

```ts
@Controller("users")
export class UsersController {
	@Get()
	@UseGuards(AuthGuard)
	findAll() {}

	@Delete(":id")
	remove() {}
}
```

```
`remove` has no guard, on the handler or on its controller. Add `@UseGuards()`, or mark the route as public with a decorator listed in `publicDecorators`.
```

The rule checks the HTTP handlers of a `@Controller` class and reports, on its name, each handler that declares no guard. A guard is declared by `@UseGuards()` of `@nestjs/common` with at least one argument, on the handler or on its class. `@UseGuards()` without arguments guards nothing and does not count.

This is a convention check, which is why it is a warning outside `recommended`.

When the file is in a TypeScript project, the handlers the file leaves without a guard are judged by the applications that serve them. An application is a call of `NestFactory.create()` in a file of the project; its modules are those reached from its root module through `imports`, by name, behind `forwardRef()` or through a call of a static method whose returned object can be read. A controller belongs to every application one of whose modules lists it in `controllers`. A guard then covers the handler when it comes from:

- a provider under `APP_GUARD` of `@nestjs/core` in any module of the application, with `useClass`, `useValue`, `useFactory` or `useExisting`;
- `useGlobalGuards()` called with at least one guard on the application, on every run, in the code that creates it or in a function it is passed to, in any file of the project;
- `@UseGuards()` with at least one guard on a class the controller extends, in any file of the project.

```ts
// app.module.ts
@Module({ imports: [UsersModule] })
export class AppModule {}

// main.ts
const app = await NestFactory.create(AppModule);

await app.listen(3000);

// users.controller.ts
@Controller("users")
export class UsersController {
	@Get()
	findAll() {}
}
```

```
`findAll` has no guard: none on the handler or its controller, and the application `AppModule` registers no global guard. Add `@UseGuards()`, register a global guard, or mark the route as public with a decorator listed in `publicDecorators`.
```

Each application is judged on its own: a global guard of one says nothing of another, and a controller two applications share is reported for the one that serves it without a guard. A handler is reported only when every part of the answer could be read. Nothing is reported when:

- an `imports`, `controllers` or `providers` array of the application is not an array literal or has an entry that cannot be told, such as a conditional or the result of a function, or a static method returns its module in a form that cannot be read;
- the root module of an application of the project is not a module class or a call of a static method of one;
- `useGlobalGuards()` is called under a condition or in a callback, or the application is returned, exported, received in a promise callback, or passed to a function that cannot be read;
- a class the controller extends is not a class declared in the project, or has a decorator that does not come from a NestJS package.

A global guard that skips some routes by reading metadata still covers them for the rule.

A controller that no application of the project serves, such as one of a library, and any controller of a file outside a TypeScript project, is read alone: its handlers without a guard are reported with the first message, and a controller with an `extends` clause is left alone, since the file does not show the guards it inherits.

| Behavior, with a guard that refuses every request                                                | Status   |
| ------------------------------------------------------------------------------------------------ | -------- |
| `APP_GUARD` provided two modules below the root, route of a module that does not import it       | 403      |
| `APP_GUARD` provided with `useValue`, `useFactory` or `useExisting`                              | 403      |
| `APP_GUARD` in the object a static method returns, the method being called in `imports`          | 403      |
| The same module imported by name                                                                 | 200      |
| `useGlobalGuards(guard)` in an imported setup function                                           | 403      |
| `useGlobalGuards()` without arguments                                                            | 200      |
| Two applications in one process share a module: the one that provides `APP_GUARD`, the other one | 403, 200 |
| `@UseGuards(guard)` on a class of another file that the controller extends                       | 403      |

These rows are asserted against NestJS 12 on Express in `src/rules/require-route-guard/integration/`.

`typescript` is loaded only for a file with a handler that neither it nor its class guards. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

A composite decorator built with `applyDecorators`, such as `@Auth("admin")`, cannot be seen through. Two options list the decorators that count, on the handler or on the class:

- `guardDecorators`: decorators that apply a guard;
- `publicDecorators`: decorators that declare a route public on purpose.

```js
{
	rules: {
		"nestjs/require-route-guard": [
			"warn",
			{
				guardDecorators: ["Auth"],
				publicDecorators: ["Public"]
			}
		]
	}
}
```

Both are matched by the name the decorator is written with (`@Public`, `@Public()`, `@auth.Public()`), whatever it is imported from, and both accept a handler the same way.

The rule has no fix.

Limitations:

- The rule says a guard is declared, not that it is the right one.
- A module of an installed package is taken to register no global guard, and its own imports are not read.
- A module imported through a call of one of its static methods is given what every one of its static methods returns.
- An application whose root module is created in another TypeScript project is not seen.
- Global guards registered with `useGlobalGuards()` do not apply to the microservices of a hybrid application; only HTTP handlers are checked.
- Handlers inherited from a base class are not checked.
- Resolvers, gateways and message handlers are not checked.

### `nestjs/no-unregistered-provider-exports`

A module can only export what it provides or imports. With NestJS 12, `@Module({ providers: [A], exports: [B] })` fails at startup with `UnknownExportException`. The rule reports the entry in the editor, before the application is started.

```ts
import { UsersRepository } from "./users.repository";
import { UsersService } from "./users.service";

@Module({
	providers: [UsersService],
	exports: [UsersService, UsersRepository]
})
export class UsersModule {}
```

```
`UsersRepository` is exported but is neither provided nor imported by `UsersModule`. Add it to `providers`, or remove the export.
```

An export is reported when its token is certain, no entry registers it, and every entry that could register it is certain: all of `providers`, and all of `imports` unless the token is a string, which cannot be a module class. An export is accepted when an entry of `providers` registers its token, or when it is a module class that `imports` holds. The spelling of a name is never used to guess what it is.

Nest extends the metadata of `@Module` with the object a static method returns for the class, so the two are read together. An export of a returned object is looked up in the `providers` and `imports` of that object and of the decorator. An export of the decorator is looked up in those of the decorator and of every object the static methods return:

```ts
@Module({ providers: [ConnectionRegistry] })
export class DatabaseModule {
	static forRoot(options: DatabaseOptions): DynamicModule {
		return {
			module: DatabaseModule,
			providers: [{ provide: DATABASE_OPTIONS, useValue: options }],
			exports: [ConnectionRegistry, DATABASE_OPTIONS]
		};
	}
}
```

#### In a TypeScript project

When a `tsconfig.json` project holds the file, the rule reads the module with the program of that project, so a name is what it is bound to in whichever file declares it:

- an imported class is that class, and two classes of the same name in two files are two tokens;
- a class imported through a barrel or a re-export is the same token as the class imported directly;
- a `const` holding a provider object is that provider, registered under its `provide`;
- a `const` holding an array, written as the value of `providers` or spread into it, gives its elements;
- a class or a token imported straight from an installed package is identified by that package.

So the example above is reported, and these are accepted or reported for what the other files declare:

```ts
// cache.providers.ts
export const CACHE: unique symbol = Symbol("cache");
export const cacheProvider: Provider = { provide: CACHE, useClass: MemoryCache };

// cache.module.ts
@Module({ providers: [cacheProvider], exports: [CACHE] })
export class CacheModule {}

// orders.module.ts
@Module({ imports: [DatabaseModule], exports: [DatabaseModule] })
export class OrdersModule {}

// invoices.module.ts: `Connection` is a provider of `DatabaseModule`, which is not re-exported
@Module({ imports: [DatabaseModule], exports: [Connection] })
export class InvoicesModule {}
```

The program is the one of the nearest `tsconfig.json` above the file, or of a project it references, with the text being linted, unsaved edits included. `typescript` is loaded and the program built the first time the rule meets a `@Module` class that writes an export; a file without one costs nothing. The rule works the same under ESLint and Oxlint, without typed-linting configuration.

#### Without a project

For a file that no `tsconfig.json` project holds, the rule reads the file alone and reports only what it establishes. The token of an entry is then certain for:

- the `provide` of a provider object, whatever it is bound to: `{ provide: CACHE, useClass: MemoryCache }`;
- a class or a `Symbol(…)` constant declared in the file, written by name;
- a string, written as a literal or through a `const`;
- `forwardRef(() => X)` where `X` is a class declared in the file.

A name imported from another file and written alone, such as `UsersService` in `providers: [UsersService]`, is not certain: it may be bound to a class, but just as well to a provider object or to a dynamic module. A module that lists imported classes in `providers` is therefore not checked, and the first example is not reported.

#### What is skipped

Each of these was run against NestJS 12, in `src/rules/no-unregistered-provider-exports/integration/`.

A call in `imports`, such as `ConfigModule.forRoot()` or a `const` holding one. The module it returns may be of any class, so beside one, only an export that is a string is checked:

```ts
@Module({
	imports: [ConfigModule.forRoot()],
	providers: [{ provide: "cache", useClass: MemoryCache }],
	exports: ["cache", "cache options", UsersRepository]
})
export class CacheModule {}
```

`"cache options"` is reported, `UsersRepository` is not.

A class that extends another. Nest reads from the base class each array the `@Module` of the subclass does not set, so this starts, and a class with a base class is not checked at all:

```ts
@Module({ providers: [{ provide: "cache", useClass: MemoryCache }] })
export class BaseCacheModule {}

@Module({ exports: ["cache"] })
export class CacheModule extends BaseCacheModule {}
```

An object a static method returns for another class. Nest extends the metadata of that class with the object, so this starts when the `@Module` of `DatabaseModule` provides `"registry"`, and such an object is not checked:

```ts
@Module({})
export class DatabaseFeatureModule {
	static forFeature(): DynamicModule {
		return { module: DatabaseModule, exports: ["registry"] };
	}
}
```

With `module: DatabaseFeatureModule`, the export of `"registry"` is reported.

Nothing is reported either for:

- `providers` or `imports` that cannot be read as a whole, when they could register the export: a call, a spread of a call, a variable that is not a `const` array, a provider object whose `provide` is not certain;
- an export of the decorator when a static method may return metadata that cannot be read, such as one annotated `DynamicModule` that returns `buildModule(options)`;
- an export whose token is not certain: a member of an object, a call, a `const` holding another name;
- an export that the module does not write in its own `exports` array, such as an element of a `const` array.

Limitations:

- In a project, a value of an installed package that the file reaches through a barrel of the project is unknown, as is a token held by a `const` that is neither a string nor a `Symbol(…)`.
- The first module file linted in a process pays for the TypeScript program of its project and for its type checker, once per project.

### `nestjs/no-uninjectable-parameter`

Nest reads the injection token of a constructor parameter from the `design:paramtypes` metadata TypeScript emits, and the one of a property under `@Inject()` from `design:type`. `tsc` writes the class there only when the annotation is a reference to a name declared as a class. For an interface it emits `Object`, and NestJS 12 fails at startup without naming the type:

```
Nest can't resolve dependencies of the UsersFacade (?). Please make sure that the argument at index [0] is available in the current module.
```

```ts
export interface UsersPort {
	find(id: string): Promise<User>;
}

@Injectable()
export class UsersFacade {
	constructor(private readonly users: UsersPort) {}
}
```

```
`UsersPort` is an interface and does not exist at runtime, so Nest has no injection token for this parameter. Name the token with `@Inject()`.
```

The rule checks the same classes as `no-type-only-injection`: every constructor parameter without a decorator, with `@Optional()` alone or with `@Inject()` without an argument, and every property under `@Inject()` without an argument. It decides from the form of the annotation, as the compiler does, and asks the type checker only what the name of a type reference is declared as. What the checker resolves an alias to is not what is emitted:

| Annotation                                                     | Emitted by `tsc`             | Reported |
| -------------------------------------------------------------- | ---------------------------- | -------- |
| a class, an abstract class, a generic class `Repository<User>` | the class                    |          |
| an interface, imported or declared in the file                 | `Object`                     | yes      |
| a type alias, of a class included: `type Users = UsersService` | `Object`                     | yes      |
| a union of classes, an intersection, an object literal type    | `Object`                     | yes      |
| `any`, `unknown`, no annotation                                | `Object`                     | yes      |
| `number`, `string`, a string literal type                      | `Number`, `String`, `String` | yes      |
| a function type; an array or a tuple                           | `Function`; `Array`          | yes      |
| `UsersService \| null`, `UsersService \| undefined`            | see below                    |          |
| a class imported type-only                                     | `Function`                   |          |

Each row is asserted on the output of `tsc` 6.0 in `src/rules/no-uninjectable-parameter/integration/`. SWC and Bun emit their own metadata, which was not checked.

For an alias, the message names the class behind it when there is one:

```ts
type Users = UsersService;

constructor(@Inject() private readonly users: Users) {}
```

```
`Users` is a type alias, and TypeScript does not emit the class behind an alias, so `@Inject()` without a token has nothing to read. Use `UsersService` as the type, or pass the token to `@Inject()`.
```

Nothing is reported when a decorator names the token: `@Inject(token)`, or a decorator other than `@Inject` and `@Optional` of `@nestjs/common`, such as `@InjectRepository(User)`, which is assumed to supply one. An abstract class is a valid token.

```ts
constructor(
	@Inject(USERS_PORT) private readonly users: UsersPort,
	@InjectRepository(User) private readonly repository: Repository<User>,
	private readonly config: ConfigService
) {}
```

#### Compiler options

The rule reads the `tsconfig.json` project that holds the file, the nearest one above it or a project it references, and reports only where it can establish that the metadata is emitted as above:

- `emitDecoratorMetadata` and `experimentalDecorators` both enabled: the rule reports;
- `emitDecoratorMetadata` set to `false`: nothing is injected by type, and nothing is reported;
- the options not set, or no project for the file: nothing is reported, since another compiler such as SWC may emit the metadata with its own configuration.

`typescript` is loaded and the program built the first time the rule meets a managed class with a parameter or property to check; a file without one costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint, without typed-linting configuration.

Limitations:

- `UsersService | null` and `UsersService | undefined` are not reported. `tsc` 6.0 emits `Object` for them under `strictNullChecks` and the class without it; this was observed on one compiler version only. The same union around an interface or an alias is reported.
- A name the checker cannot resolve is not reported, nor is a name that a value also declares, such as an enum or a constant beside an interface.
- A type-only import is left to `no-type-only-injection`.
- A rest parameter is not checked.
- A managed class that the application builds itself with `new`, such as a filter, never goes through injection and is reported all the same.
- `Module` classes, and classes registered as providers without a decorator, are not checked.

### `nestjs/prefer-no-content-response`

A handler that returns nothing still answers with the default status of its method. NestJS 12 on Express answers `200` for such a `GET` or `DELETE` handler and `201` for a `POST` one, with an empty body. `204 No Content` says the same thing accurately.

```ts
@Controller("users")
export class UsersController {
	@Delete(":id")
	async remove(@Param("id") id: string): Promise<void> {
		await this.users.remove(id);
	}

	@Post(":id/activate")
	activate(@Param("id") id: string) {
		this.users.activate(id);
	}
}
```

```
`remove` returns no content but answers `200`. Declare the status: `@HttpCode(HttpStatus.NO_CONTENT)`.
`activate` returns no content but answers `201`. Declare the status: `@HttpCode(HttpStatus.NO_CONTENT)`.
```

The rule checks the HTTP handlers of a `@Controller` class and reports, on its name, each handler whose return type, declared or inferred, is `void`, `undefined`, a promise of them or an alias of these, when the handler declares no status. `@HttpCode()` of `@nestjs/common` declares one whatever its value: a `202 Accepted` or a kept `200` is a choice.

Nothing is reported for:

- a handler that injects `@Res()`, `@Response()` or `@Next()`, with or without `passthrough`, since the status may be set on the response;
- a handler under `@Redirect()`, `@Render()` or `@Sse()`;
- a return type that can hold a value, such as `User | undefined`, `Promise<User | void>`, `null`, `any`, `unknown` or `Observable<void>`, whose emitted value decides;
- `never` and `Promise<never>`, and a type that cannot be resolved.

A handler with several HTTP method decorators is reported once, with the default status of the first, the one Nest routes. Under `@All()` the status is `200` whatever the method of the request.

`@HttpCode()` applied through a composite decorator built with `applyDecorators` cannot be seen. The `statusDecorators` option lists the decorators that declare a status, by the name they are written with (`@NoContent`, `@NoContent()`, `@responses.NoContent()`):

```js
{
	rules: {
		"nestjs/prefer-no-content-response": [
			"warn",
			{
				statusDecorators: ["NoContent"]
			}
		]
	}
}
```

An interceptor may turn the empty result into a body, and `204` would then be wrong. The rule cannot see global interceptors, which is the main reason it is a warning outside `recommended`: an application with such an envelope interceptor leaves it off.

The return type is read from the `tsconfig.json` project that holds the file, the nearest one above it or a project it references. `typescript` is loaded and the program built the first time a handler is left that its decorators, its parameters and its written return type do not decide: a handler written with `string`, `User[]` or `Promise<string>` costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint, without typed-linting configuration.

Limitations:

- Nothing is reported for a file that no `tsconfig.json` project holds.
- A handler without a declared return type whose body always throws is inferred as `void` by TypeScript, and reported. Declare it `never`.
- `null` is not reported, although Express sends an empty body for it as well.
- `@ApiResponse()` and `@ApiNoContentResponse()` of `@nestjs/swagger` document a status and declare none: they are not read.
- Resolvers, gateways and message handlers are not checked.
- The statuses are asserted against NestJS 12 on Express in `src/rules/prefer-no-content-response/integration/`. Fastify was not checked.

### `nestjs/require-injectable-decorator`

TypeScript emits the parameter types of a constructor, `design:paramtypes`, only for a class that has a decorator or a decorated constructor parameter. A class without either gives Nest no parameter list: Nest calls its constructor without arguments, the application starts, and the failure comes later as a `TypeError` on first use.

```ts
// mailer.ts
export class Mailer {
	constructor(private readonly config: ConfigService) {}
}

// mail.module.ts
@Module({ providers: [Mailer] })
export class MailModule {}
```

```
`Mailer` is provided by `MailModule` but has no decorator, so its constructor parameters are not injected and `config` is `undefined`. Add `@Injectable()`.
```

The rule reports a class declaration, on its name, when the three hold:

- it has no decorator, extends nothing, and its constructor has at least one parameter and no decorated parameter;
- a `tsconfig.json` project holds its file;
- the project shows that Nest instantiates it: a module names it in `providers` or `controllers`, in `@Module` or in an object a static method returns; a provider object names it with `useClass`; or `@UseGuards()`, `@UseInterceptors()`, `@UsePipes()` or `@UseFilters()` names it on a class a module instantiates, or on one of its methods.

The class is matched by its declaration, through imports, barrels and `const` arrays, never by its name. One mistake gives one report, in the file of the class: the message names one place, a module before a decorated class, then the first by name. The suggestion adds `@Injectable()` and its import from `@nestjs/common`, or `@Controller()` for a class named in `controllers`.

Nothing is reported for:

- a class without constructor parameters;
- a class that extends another, with or without its own constructor;
- a class with any decorator, of Nest or not;
- a constructor with at least one decorated parameter, such as `@Inject()`;
- a class used only with `useFactory`, `useValue` or `useExisting`, or passed to an enhancer decorator as an instance;
- a class nothing in the project names, and a class of a dependency.

| Class                                                        | `design:paramtypes` from `tsc` | What NestJS 12 passes        |
| ------------------------------------------------------------ | ------------------------------ | ---------------------------- |
| no decorator                                                 | not emitted                    | `undefined`                  |
| a class decorator, of Nest or not                            | emitted                        | the dependencies             |
| one decorated constructor parameter                          | emitted for every parameter    | the dependencies             |
| a decorated method only                                      | not emitted                    |                              |
| no decorator, no constructor, extends a decorated class      | not emitted                    | the dependencies of the base |
| no decorator, its own constructor, extends a decorated class | not emitted                    | the dependencies of the base |

A subclass without a decorator is injected according to the parameter list of its decorated base class, whatever its own constructor declares: with `constructor(clock: Clock, dep: Dep)` over a base that takes `dep: Dep`, the subclass receives the `Dep` as `clock` and `undefined` as `dep`. Since the same subclass works while both constructors take the same dependencies, the rule leaves every class that extends another alone.

A guard, a pipe, an interceptor and a filter without a decorator each get `undefined`, and the route still answers. A class listed in `controllers` without a decorator gets `undefined` in an application context; an HTTP application refuses to start, since the class has no `@Controller()`. These rows are asserted on the output of `tsc` 6.0 and against NestJS 12 on Express in `src/rules/require-injectable-decorator/integration/`.

`typescript` is loaded and the module index of the project built the first time the rule meets a class without a decorator whose constructor has undecorated parameters only; any other file costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

Limitations:

- A class that extends another is never reported, so a subclass whose base classes have no decorator either, or whose constructor takes other parameters than its decorated base class, is missed.
- A class named only where the project cannot be read statically is not reported: a call, or an array or a provider object reached through a name that is not a `const`.
- An enhancer passed to a parameter decorator such as `@Body(TrimPipe)`, set with `app.useGlobalGuards()`, or applied by a decorator the class inherits or composes with `applyDecorators` is not followed.
- A class expression is not checked.
- Whether the project emits decorator metadata is not read: with another compiler, or without `emitDecoratorMetadata`, the class is reported all the same.
- The suggestion does not check that the name of the decorator is free in the file.

### `nestjs/no-unprovided-injectable`

A class under `@Injectable()` that no module provides cannot be injected: the application stops at startup with "Nest can't resolve dependencies", in the module of whatever asks for it. A controller that no module lists has no route, and each one answers 404 without an error anywhere.

```ts
// reports.service.ts
@Injectable()
export class ReportsService {}

// reports.controller.ts
@Controller("reports")
export class ReportsController {}

// app.module.ts: neither class is named
@Module({ providers: [ReportsFacade] })
export class AppModule {}
```

```
`ReportsService` is not provided by any module, so it cannot be injected. Add it to the `providers` of a module.
`ReportsController` is not listed in the `controllers` of any module, so its routes are not registered.
```

The rule checks a named class declaration decorated with `@Controller()`, `@Injectable()`, `@Resolver()` of `@nestjs/graphql` or `@WebSocketGateway()` of `@nestjs/websockets`. It is not in `recommended`: it reads every module of the project, and it is only as right as the project is statically readable.

A class is registered when a module of the `tsconfig.json` project that holds its file:

- lists it in `providers` or `controllers`, in `@Module` or in an object a static method returns, by name, through a `const` array or behind `forwardRef`;
- has a provider object that names it as its `provide` token, with `useClass` or with `useExisting`.

The class is matched by its declaration, through imports and barrels, never by its name: a class with the name of a provided class of another file is still reported.

A class that is not registered is reported, on its name, when the three hold:

- The project starts an application: one of its files calls a method of `NestFactory` of `@nestjs/core`. The classes of any other project are those of a library, which the applications of other projects provide.
- The entry point of the package that holds the file does not export the class. The entry point is read from `main`, `module`, `types` and `exports` of the nearest `package.json`, and a compiled one is matched to its source with `outDir` and `rootDir`.
- No file of the project refers to the class. Or every reference names its type only, every module of the project could be read, and the class cannot be a guard, a pipe, an interceptor, a filter, a middleware or a Passport strategy.

So a guard that only `implements CanActivate` and that nothing names is reported, and so is a service that a constructor parameter asks for while no module provides it.

Nothing is reported for:

- an abstract class, and the default export of a file;
- a class the code of the application hands over: an argument, an element of an array, a property value, the operand of `new`, the base of a class, an alias, an import or export that renames it. This is the class passed to `QueueModule.register({ worker: WorkerService })`, the guard under `@UseGuards(SessionGuard)`, the one a factory builds;
- a class a type names when it may be an enhancer: it implements `CanActivate`, `PipeTransform`, `NestInterceptor`, an exception filter interface or `NestMiddleware` of `@nestjs/common`, itself or through what it extends, or it inherits from something the program cannot read to the end, as `PassportStrategy(Strategy)`;
- a class a type names when a module of the project has a part that cannot be read, such as `providers: buildProviders()`;
- any class when no `tsconfig.json` project holds the file.

The files that import `@nestjs/testing` are test code: what they do with a class does not count, so a class that only `Test.createTestingModule()` provides is reported.

In a monorepo, each file is read in the project of its nearest `tsconfig.json`. A library package with a `tsconfig.json` of its own starts no application and is not checked. A library that shares the project of the application is checked, except for what its entry point exports.

`typescript` is loaded and the module index of the project built the first time the rule meets such a class; any other file costs nothing. The files of the project are searched for the name of a class only once no module registers it: one text search per file, then one symbol lookup per identifier so spelled. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint. What Nest does with an unprovided injectable and an unlisted controller is asserted against NestJS 12 on Express in `src/rules/no-unprovided-injectable/integration/`.

Limitations:

- A class that application code hands over without anything registering it is not reported. Neither is one that a test without `@nestjs/testing` builds with `new`.
- A project without a call of `NestFactory` is never checked, an application started from another project included.
- A class provided by a module of another project is reported when its own project starts an application of its own.
- A default export is not checked, and a class read from a namespace with a string, `services["ReportsService"]`, is seen as unreferenced.
- A package whose entry point is declared with a `*` pattern, or compiled where no source file can be matched, is not checked. A compiled entry point is matched only in a project that declares both `outDir` and `rootDir`.
- A class expression is not checked.

### `nestjs/no-misplaced-module-metadata`

Each array of `@Module()` takes one kind of class: `imports` takes modules, `controllers` controllers, `providers` providers. TypeScript accepts any class in any of them. Nest refuses some of these mistakes at startup and accepts the others without a word:

```ts
@Module({ providers: [UsersService, DatabaseModule] })
export class UsersModule {}
```

```
`DatabaseModule` is a module, and in `providers` it is instantiated as a plain provider: nothing it declares is registered. Move it to `imports`.
```

```ts
@Module({ imports: [UsersService] })
export class UsersModule {}
```

```
`UsersService` is a provider, not a module. Move it to `providers`.
```

A class has a role for each kind of decorator on its declaration: `@Module()` makes it a module, `@Controller()` a controller, and `@Injectable()`, `@Catch()`, a gateway, a resolver, a CQRS handler or a queue processor a provider. The rule reports, on the entry, a class named in `imports`, `controllers` or `providers` that has at least one role and not the one its array takes. It reads `@Module()` and the objects a static method returns for the class. In `imports`, `forwardRef(() => X)` is read as `X`.

| Entry                                                 | NestJS 12                                                                  | Reported |
| ----------------------------------------------------- | -------------------------------------------------------------------------- | -------- |
| a provider or a controller in `imports`               | stops at startup: `… cannot appear in the "imports" array of a module`     | yes      |
| a module in `providers`                               | starts; the module is a plain provider, and its own providers do not exist | yes      |
| a controller in `providers`                           | starts; its routes answer 404                                              | yes      |
| a provider or a module in `controllers`               | an HTTP application stops at startup: `An invalid controller …`            | yes      |
| a controller that is a provider too, in `providers`   | starts; its routes answer 404                                              | no       |
| a controller that is a provider too, in `controllers` | starts; its routes answer                                                  | no       |
| a controller that is a provider too, in `imports`     | stops at startup                                                           | yes      |
| a module that is a provider too, in `imports`         | stops at startup: `… is decorated with @Injectable() and cannot appear …`  | yes      |
| a module that is a controller too, in `imports`       | stops at startup: `… is decorated with @Controller() and cannot appear …`  | yes      |

These rows are asserted against NestJS 12 on Express in `src/rules/no-misplaced-module-metadata/integration/`.

A module that is a provider or a controller too is reported in `imports` with a message of its own, since the entry is where a module goes and the other decorator is the mistake:

```
`InjectableModule` is a module, but it also carries `@Injectable()`, which Nest refuses in `imports` at startup. Remove `@Injectable()` from the class.
```

When a `tsconfig.json` project holds the file, the class is the one the module index of the project gives for the entry, through imports, barrels and re-exports, and its decorators are read where it is declared. Without a project, only a class declared in the file of the module is read.

Nothing is reported for:

- a class without any of these decorators: one in `controllers` or `providers` is the subject of `nestjs/require-injectable-decorator`;
- a class of a dependency, whose declaration file shows no decorator, and a name that resolves to no class;
- a provider object, a dynamic module call such as `ConfigModule.forRoot()`, an entry read through a constant array or a spread;
- in `controllers` and `providers`, a class that has the role of its array among others;
- anything in `exports`.

The suggestion moves the entry to the end of the array that takes it, in the same object, and adds that array after the last property when the object does not set it. It is offered when the class has a single role, the entry is written as a name directly in an array literal, and the destination is absent or an array literal.

A provider listed only in `imports`, or a controller listed only in `providers`, is reported here and not by `nestjs/no-unprovided-injectable`.

`typescript` is loaded and the module index of the project built the first time the rule meets a `@Module` class with a name in `imports`, `controllers` or `providers`; any other file costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

Limitations:

- A class with several roles outside the array of each is reported without a suggestion.
- A class under both `@Controller()` and `@Injectable()` is not reported in `providers`, although NestJS 12 then registers none of its routes and each answers 404: whether it is meant as a controller or as a provider cannot be told.
- `forwardRef()` is read in `imports` only, and an entry behind it gets no suggestion.
- A decorator built with `applyDecorators` or by a local function gives no role.
- A provider in `controllers` starts in an application context without HTTP; it is reported all the same.

### `nestjs/no-multiple-provider-registrations`

A class listed in the `providers` of two modules is two providers: each module has its own instance, so state kept in the provider is split and its lifecycle hooks run once per module. It is the usual shortcut for an unresolved dependency, in place of importing the module that exports the provider:

```ts
@Module({ providers: [UsersService], exports: [UsersService] })
export class UsersModule {}

@Module({ providers: [OrdersService, UsersService] })
export class OrdersModule {}
```

```
`UsersService` is also provided by `UsersModule`, so each module gets its own instance. Import `UsersModule`, which exports it, instead of providing it again.
```

The rule reports, on the entry, a class named in the `providers` of a module when another module of the project names the same class in its `providers`. It reads `@Module()` and the objects a static method returns for the class. The class is the one the name is bound to, through imports, aliases, barrels and re-exports, never a class of the same name; a class of a package, such as `Logger`, is matched the same way.

Which module owns a provider is not knowable in general. When exactly one of the modules that provide the class exports it, that module is not reported, and the others are told to import it. When none or several export it, each of them is reported and names the others:

```
`Clock` is also provided by `BillingModule` and `StorageModule`, so each module gets its own instance. Provide it in one module that exports it, and import that module in the others.
```

So it is, too, when the `exports` of one of these modules cannot be read in full: no module is then named as the owner.

| Modules                                                                  | NestJS 12                                           |
| ------------------------------------------------------------------------ | --------------------------------------------------- |
| two modules provide the class                                            | two instances, one for the consumers of each module |
| one module provides and exports the class, the other imports that module | one instance, shared                                |
| one module provides a transient class                                    | one instance for each consumer                      |

These rows are asserted against NestJS 12 in `src/rules/no-multiple-provider-registrations/integration/`.

Nothing is reported for:

- a transient provider, `@Injectable({ scope: Scope.TRANSIENT })`, which is instantiated for each consumer wherever it is provided, and a class whose scope cannot be read;
- a provider object, which is an explicit definition: it is not reported, and does not count as a registration of the class it provides or instantiates;
- a testing module, which is no `@Module` class;
- a class that one module alone names several times, the subject of `nestjs/no-duplicate-provider-token`.

Some providers are meant to be provided where they are used. The `allowedProviders` option lists their classes, by the name each is declared or exported under:

```js
{
	rules: {
		"nestjs/no-multiple-provider-registrations": [
			"warn",
			{
				allowedProviders: ["Logger"]
			}
		]
	}
}
```

The modules are those of the `tsconfig.json` project that holds the file, so nothing is reported for a file outside any project. `typescript` is loaded and the module index of the project built the first time the rule meets a `@Module` class with a name in `providers`; any other file costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

Limitations:

- A module whose `providers` cannot be read hides its registrations. An entry read through a constant array or a spread counts as a registration, but is not reported itself.
- The scope of a class of a package is not visible in its declaration file: such a class is reported like a singleton.
- A request-scoped provider is reported like a singleton.
- A dynamic module counts as one module, however many times and with whatever options its static methods are called.
- `forwardRef()` in `providers` is not read.

### `nestjs/no-request-scope-in-singleton-host`

Some classes are registered once, when the application starts, by an integration that knows nothing of the request scope. Nest instantiates a request-scoped class for a request only, so such a class is not there when its integration looks for it:

```ts
@Injectable({ scope: Scope.REQUEST })
export class JwtStrategy extends PassportStrategy(Strategy) {}
```

```
A Passport strategy is registered once, so Nest never instantiates a request-scoped one. Remove the scope, and resolve request-scoped providers with `ModuleRef` inside `validate()`.
```

The request scope also propagates: a class that injects a request-scoped provider becomes request-scoped itself, so the mistake does not need the word `REQUEST` in the file where it bites.

```ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(private readonly tenant: TenantContext) {
		super();
	}
}
```

```
`JwtStrategy` becomes request-scoped because it injects `TenantContext`, and Nest never instantiates a request-scoped strategy. Resolve `TenantContext` with `ModuleRef` inside `validate()`.
```

A singleton host is a class that extends the result of `PassportStrategy()` of `@nestjs/passport`, or that has an instance method under `@Cron()`, `@Interval()` or `@Timeout()` of `@nestjs/schedule`. No other integration is covered.

| Host                                                                        | NestJS 12                                                                                |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| strategy in the default scope                                               | instantiated once, the request is authenticated                                          |
| strategy with `scope: Scope.REQUEST`, `durable` or not                      | never instantiated, the request fails with 500 as for a strategy that was never declared |
| strategy that injects a request-scoped class, at depth one or two           | same                                                                                     |
| strategy that injects a durable class or the `REQUEST` token                | same                                                                                     |
| strategy that injects a request-scoped class a provider object replaces     | instantiated once, the request is authenticated                                          |
| strategy that resolves the class with `ModuleRef` inside `validate()`       | instantiated once, the request is authenticated                                          |
| class with scheduled methods in the default scope                           | instantiated once, its cron, interval and timeout methods run                            |
| the same class with `scope: Scope.REQUEST`, `durable` or not                | never instantiated, no method runs, one warning per method when the application starts   |
| the same class injecting a request-scoped class, a durable one or `REQUEST` | same                                                                                     |
| the same class resolving the provider with `ModuleRef` inside the method    | instantiated once, the method runs                                                       |

These rows are asserted against NestJS 12, `@nestjs/passport` 12 and `@nestjs/schedule` 12 in `src/rules/no-request-scope-in-singleton-host/integration/`.

A host whose own `@Injectable()` or `@Controller()` sets `scope: Scope.REQUEST` is reported on its name. This is read from the file alone.

A host in the default scope is reported on each constructor parameter that makes it request-scoped for certain. The token of the parameter, its type or the argument of `@Inject()`, must be:

- a class of the project that declares the request scope on itself;
- a class in the default scope whose own constructor injects one of these, at any depth, in which case the message names every class on the way;
- the `REQUEST` token of `@nestjs/core`.

Nothing is reported for a dependency that is not certain:

- a custom token, a type that leaves no class at run time, a class of a package;
- a class a provider object is registered under in any module of the project: `{ provide: TenantContext, useValue: … }` replaces the class and its scope. The same holds for the host itself;
- any dependency when a module of the project cannot be read in full, since it may hold such a provider object;
- a transient class, or one whose scope cannot be read, on the way.

Injecting `ModuleRef` exempts nothing by itself. The valid form is a host that is not request-scoped and resolves the scoped provider at call time:

```ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(private readonly moduleRef: ModuleRef) {
		super();
	}

	async validate(request: Request, payload: Payload) {
		const contextId = ContextIdFactory.getByRequest(request);
		const tenant = await this.moduleRef.resolve(TenantContext, contextId);
	}
}
```

Propagation is read from the module index of the `tsconfig.json` project that holds the file, so only the declared scope is reported for a file outside any project. `typescript` is loaded the first time the rule meets a host in the default scope with constructor parameters; any other file costs nothing. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

Limitations:

- A class that inherits from a strategy class, or inherits its scheduled methods, is not a host.
- Request scope that reaches a host through an injected property, an enhancer, a transient provider, a base class constructor or the `scope` of a provider object is not followed.
- A provider object registered under a class by a dynamic module of a package is not seen.
- CQRS handlers, event listeners and queue processors are not covered.

### `nestjs/require-shutdown-hooks`

Nest listens to no termination signal unless it is asked to. An orchestrator stops a container with `SIGTERM`, which then ends the process at once: `onModuleDestroy`, `beforeApplicationShutdown` and `onApplicationShutdown` never run, so connections are not closed and queued work is not flushed.

```ts
async function bootstrap() {
	const app = await NestFactory.create(AppModule);

	await app.listen(3000);
}
```

```
This application starts without shutdown hooks, so a termination signal ends the process before `onModuleDestroy` and `onApplicationShutdown` run. Call `app.enableShutdownHooks()` before it starts listening.
```

| Application                                                              | NestJS 12, on a signal                                              |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| HTTP application or microservice without `enableShutdownHooks()`         | the signal ends the process, no hook runs                           |
| HTTP application with `enableShutdownHooks()`                            | the hooks run with the signal name and the server is closed         |
| HTTP application with `enableShutdownHooks(["SIGTERM"])`                 | so it is on `SIGTERM`; `SIGINT` ends the process, no hook runs      |
| HTTP application whose `SIGTERM` handler calls `close()`                 | the hooks run without a signal name, the server is closed           |
| microservice with `enableShutdownHooks()`                                | the hooks run with the signal name                                  |
| hybrid application with `enableShutdownHooks()` on the host              | the hooks run, the server and the connected microservice are closed |
| hybrid application with `enableShutdownHooks()` on the microservice only | the hooks run, the HTTP server is not closed                        |

These rows are asserted against NestJS 12 on Express and the TCP transport in `src/rules/require-shutdown-hooks/integration/`.

An application is the result of `NestFactory.create()` or `NestFactory.createMicroservice()`, `NestFactory` bound to its import from `@nestjs/core`. It is checked when the same code calls `listen()` or `startAllMicroservices()` on it, and the report is on the first of these calls. An application context, an application that is only initialized and a testing application are not checked.

The application is covered when one of these runs whenever the starting call does:

- `enableShutdownHooks()` called on it, with or without signals;
- `process.on()` or `process.once()` registering, for a constant signal name such as `"SIGTERM"`, a function that always calls `close()` on it.

```ts
const app = await NestFactory.create(AppModule);

process.once("SIGTERM", () => {
	void app.close();
});

await app.listen(3000);
```

A `close()` that no signal leads to covers nothing, and neither does a signal handler that does something else.

The application is followed through the `const` or once-assigned variable that holds it, through the methods that return it, such as `setGlobalPrefix()`, and into the functions it is passed to. A function declared in the file is read there. A function imported from another file is read from the `tsconfig.json` project that holds the linted file, through re-exports and barrels, three calls deep:

```ts
// main.ts
const app = await NestFactory.create(AppModule);

setupHttpApplication(app);

await app.listen(3000);

// setup/app.setup.ts
export function setupHttpApplication(app: INestApplication): void {
	app.enableCors();
	app.enableShutdownHooks();
}
```

When such a function does not enable the hooks, the message names it:

```
This application starts without shutdown hooks, so a termination signal ends the process before `onModuleDestroy` and `onApplicationShutdown` run. Nothing enables them in `setupHttpApplication()` either. Call `enableShutdownHooks()` on the application before it starts listening.
```

Hooks enabled under a condition, in a loop or in a `catch`, here or in a function the application is passed to, have their own message and no suggestion, since the condition may be meant:

```ts
if (process.env.NODE_ENV === "production") {
	app.enableShutdownHooks();
}

await app.listen(3000);
```

```
This application enables shutdown hooks only under a condition, so it can start without them.
```

A call in every branch of an `if` / `else` is accepted, and so is one under the same condition as the starting call.

Nothing is reported when what may cover the application cannot be established:

- the application is returned, exported, stored in a property, an array or a variable declared outside the function, destructured, or passed to a method, to `new`, or to a function that cannot be read: one of a package or of a declaration file, one with a destructured parameter, or an imported one when no project holds the file. A function, a static method or a class imported from a `@nestjs/…` package, such as `SwaggerModule.setup()`, is not such an escape;
- `enableShutdownHooks()` is called in a callback, after a statement that may return or throw once the application has started, or on what `connectMicroservice()` returns;
- a function closes the application under a condition, or is registered for an event that is not a constant signal name, on something other than `process`, or for each signal of an array.

The suggestion inserts `app.enableShutdownHooks();` before the statement that starts the application. It is offered when the application is held by a variable, is passed to no function, and is started in a statement of a block or of the file.

`typescript` is loaded only when an application reaches an imported function while nothing in the file covers it. The linted text is the one read, unsaved edits included. The rule works the same under ESLint and Oxlint.

Limitations:

- Which signals are listened to is not judged: `enableShutdownHooks(["SIGINT"])` is accepted.
- An application returned by a function of the project, or received in a promise callback (`NestFactory.create(AppModule).then(…)`), is not followed.
- Listening started inside a function the application is passed to is not reported.
- A function reached through a member, such as `setup.http(app)`, is not read.
- A signal handler registered under a condition gets the message about conditional hooks.
