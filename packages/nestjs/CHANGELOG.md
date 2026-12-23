# @gabroberge/eslint-plugin-nestjs

## 0.3.1

### Patch Changes

- Updated dependencies []:
    - @gabroberge/oxlint-estree@0.4.1

## 0.3.0

### Minor Changes

- [`a26a8d7`](https://github.com/gabroberge/lint-turborepo/commit/a26a8d7bd31dbf713839a168270770fce8a12b02) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-app-token-lookup`, which reports `APP_GUARD`, `APP_PIPE`, `APP_FILTER` and `APP_INTERCEPTOR` of `@nestjs/core` used as the argument of `@Inject()`, in the `inject` of a factory provider, or as the token of `get()` or `resolve()` on a receiver the file shows to be a Nest container. A provider registered under one of them is a global enhancer and cannot be retrieved. It is an error in `recommended`.

- [`2e32b6d`](https://github.com/gabroberge/lint-turborepo/commit/2e32b6da34430aff2be30939a5f7c891199ea415) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-duplicate-decorators`, which reports a decorator that stores one value when it is applied more than once on the same class, member or parameter: `Catch`, `Controller`, `Global`, `HttpCode`, `Injectable`, `Module`, `Redirect`, `Render`, `Sse`, `Version` and the HTTP method decorators, taken as one group. The `additionalDecorators` option adds names to that list. It is an error in `recommended`.

- [`a9ef114`](https://github.com/gabroberge/lint-turborepo/commit/a9ef114507dc13c27a2846c7a6b6c039f474f10f) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-duplicate-provider-token`, which reports a provider whose token an earlier entry of the same `providers` array already registers: Nest keeps the last one and drops the others. Tokens are compared by what they are bound to, and several providers under `APP_GUARD`, `APP_PIPE`, `APP_FILTER` or `APP_INTERCEPTOR` of `@nestjs/core` are accepted. It is an error in `recommended`.

- [`49279bd`](https://github.com/gabroberge/lint-turborepo/commit/49279bd04843e81dd5c67069d7887d84dc7e083d) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-duplicate-routes`, which reports a handler whose HTTP method, path and version an earlier handler of the same controller already has: the first one answers every request. Paths are compared without their leading and trailing slashes and without the names of their parameters. It is an error in `recommended`.

- [`d498646`](https://github.com/gabroberge/lint-turborepo/commit/d498646fa741153eb84076b8a8cbf7b6a441c368) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-forward-ref`, which reports every call of `forwardRef` bound to its import from `@nestjs/common`, for teams that keep their dependency graph free of cycles. It is a warning, outside `recommended`, without a fix.

- [`52d00be`](https://github.com/gabroberge/lint-turborepo/commit/52d00be713524d2218f1328e082419fdb76b13a9) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-mismatched-factory-inject`, which reports a factory provider whose parameters and `inject` tokens do not match by position: a parameter without a token receives `undefined`, and a token without a parameter is resolved for nothing. Provider objects are checked in the `providers` of a module and in variables annotated `Provider` or `FactoryProvider`. It is an error in `recommended`.

- [#81](https://github.com/gabroberge/lint-turborepo/pull/81) [`fb6d060`](https://github.com/gabroberge/lint-turborepo/commit/fb6d0603d4e14e122d01afa90122a6d83de337c9) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-misplaced-module-metadata`, which reports a class named in `imports`, `controllers` or `providers` of a module when its decorators make it another kind of class: a module in `providers` or `controllers`, a provider or a controller in `imports`, a provider in `controllers`, a controller in `providers`. It is an error, in `recommended`, without option, and suggests moving the entry to the array that takes it. It reads the classes of the `tsconfig.json` project that holds the file, and only the classes of the file without one.

- [#82](https://github.com/gabroberge/lint-turborepo/pull/82) [`0ef1ac4`](https://github.com/gabroberge/lint-turborepo/commit/0ef1ac48504bfe7c86625b556485178aab0d1ae5) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-multiple-provider-registrations`, which reports a class named in the `providers` of a module when another module of the project names the same class in its own: each module then has its own instance. When exactly one of these modules exports the class, the others are reported and told to import it; otherwise each is reported and names the others. Transient providers, provider objects, testing modules and the class names listed in `allowedProviders` are not reported. The modules are read from the `tsconfig.json` project of the file, so nothing is reported without one. It is a warning outside `recommended`, without fix.

- [`7f3ccf4`](https://github.com/gabroberge/lint-turborepo/commit/7f3ccf4350a2c8b0a02e2f3433ed6d91230136d7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-redundant-inject`, which reports `@Inject(X)` on a constructor parameter typed `X`, where Nest already reads the token from the type. A suggestion removes the decorator, and the `Inject` import when that was its last use. It is a warning, outside `recommended`, since removing the decorator requires `emitDecoratorMetadata`.

- [#83](https://github.com/gabroberge/lint-turborepo/pull/83) [`baaf2b3`](https://github.com/gabroberge/lint-turborepo/commit/baaf2b3081b50741479fb362ea864e9cb0a8ac82) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-request-scope-in-singleton-host`, which reports a Passport strategy (a class extending `PassportStrategy()` of `@nestjs/passport`) or a class with `@Cron()`, `@Interval()` or `@Timeout()` methods of `@nestjs/schedule` that is request-scoped: Nest never instantiates it, so the strategy is absent and the methods never run. The scope declared on the class is read from the file. A host in the default scope is also reported on each constructor parameter that makes it request-scoped for certain: a class of the project that declares the request scope, a class that injects one at any depth, or the `REQUEST` token. That part reads the `tsconfig.json` project of the file, and abstains for custom tokens, for a class a provider object is registered under, and when a module of the project cannot be read in full. It is an error in `recommended`, without fix.

- [`2488033`](https://github.com/gabroberge/lint-turborepo/commit/24880339ada7d84dfcf1bc426d49543d0864b285) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-request-scoped-lifecycle-hooks`, which reports a lifecycle hook method (`onModuleInit`, `onApplicationBootstrap`, `onModuleDestroy`, `beforeApplicationShutdown`, `onApplicationShutdown`) on a class whose `@Injectable` or `@Controller` sets `scope: Scope.REQUEST`: Nest never calls it. It is an error in `recommended`.

- [`798318a`](https://github.com/gabroberge/lint-turborepo/commit/798318a464f757f5bf27539fcb5fcbcfafffa68e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-res-without-passthrough`, which reports a value returned by a controller handler that injects `@Res()`, `@Response()` or `@Next()` without `{ passthrough: true }`: Nest does not send it. It is an error in `recommended`. A suggestion adds `passthrough: true` to `@Res()` or `@Response()`.

- [`bb38bd6`](https://github.com/gabroberge/lint-turborepo/commit/bb38bd6299137c441b237822d581832790fa8448) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-type-only-injection`, which reports a constructor parameter or an `@Inject()` property of a NestJS-managed class whose type is imported type-only while nothing else names the injection token. It is an error in `recommended`, and suggests importing the name as a value.

- [#77](https://github.com/gabroberge/lint-turborepo/pull/77) [`dca3f4d`](https://github.com/gabroberge/lint-turborepo/commit/dca3f4d93a05098413b3bb0cac352447e14e57d7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-uninjectable-parameter`, which reports a constructor parameter, or a property under `@Inject()` without a token, of a class managed by Nest when the metadata `tsc` emits for its annotation is not a class: an interface, a type alias (an alias of a class included), a union or an intersection, a primitive, a function, array or object type, `any`, `unknown`, or no annotation. The rule decides from the form of the annotation and asks the type checker only what the name of a type reference is declared as. It reports only in a `tsconfig.json` project that enables both `emitDecoratorMetadata` and `experimentalDecorators`; `typescript` is loaded once a managed class has a parameter or property to check. `Dep | null` and `Dep | undefined` are not reported. It is an error in `recommended`.

- [`e4f84cc`](https://github.com/gabroberge/lint-turborepo/commit/e4f84cc7a0150ffd36ca9c4fbfa093d7086deff0) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-unknown-route-param`, which reports `@Param("name")` in a controller handler when no controller prefix and no path of the handler declares `name`, and a name written with its colon. It is an error in `recommended`. `ignoredParams` lists the parameters of prefixes set outside the controller.

- [#80](https://github.com/gabroberge/lint-turborepo/pull/80) [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-unprovided-injectable`, which reports a class under `@Injectable()`, `@Resolver()` or `@WebSocketGateway()` that no module of its application provides, and a `@Controller()` class that no module lists. It is an error, outside `recommended`, without option or fix. It reads the modules of the `tsconfig.json` project that holds the file, and reports only in a project that starts an application with `NestFactory`.

- [#76](https://github.com/gabroberge/lint-turborepo/pull/76) [`2b6a8b0`](https://github.com/gabroberge/lint-turborepo/commit/2b6a8b0485c9e0d03563dd103d61acacb1f67226) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-unregistered-provider-exports`, which reports an entry of `exports` that the module neither provides nor imports, for which Nest throws `UnknownExportException` at startup. The metadata of `@Module` and of the objects the static methods of the class return are read together. When a `tsconfig.json` project holds the file, imported names are read with the program of that project: a class, a provider object or an array another file declares is what the module lists, so `providers: [UsersService], exports: [UsersService, UsersRepository]` is reported with both classes imported. Without a project, only what the file establishes is used, and a name imported from another file makes the module unchecked. `typescript` is loaded only once the rule meets a `@Module` class that writes an export. It is an error in `recommended`.

- [`4a582dd`](https://github.com/gabroberge/lint-turborepo/commit/4a582dde5a088238f1d370c2e812535c476a3d8c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-unwrapped-forward-ref-type`, which reports a constructor parameter or a property decorated `@Inject(forwardRef(() => X))` and typed as the imported class `X` itself. The type is emitted as decorator metadata, so two files that import each other fail to load in an ES module build, and in any build compiled with SWC. It is an error, outside `recommended`, without a fix.

- [#78](https://github.com/gabroberge/lint-turborepo/pull/78) [`b13bd36`](https://github.com/gabroberge/lint-turborepo/commit/b13bd368db7899b270bbe21983ef8c10472a5579) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/prefer-no-content-response`, which reports an HTTP handler whose return type, declared or inferred, is `void`, `undefined`, a promise of them or an alias of these, when it declares no status with `@HttpCode()`: it answers `201` under `@Post()` and `200` otherwise, with an empty body. A handler that injects `@Res()`, `@Response()` or `@Next()`, or stands under `@Redirect()`, `@Render()` or `@Sse()`, is not reported, nor is a return type that can hold a value, `never`, or a type that cannot be resolved. The `statusDecorators` option lists composite decorators that declare a status. The return type is read from the `tsconfig.json` project of the file, and `typescript` is loaded once a handler is left that the file alone does not decide. It is a warning outside `recommended`, without fix.

- [#79](https://github.com/gabroberge/lint-turborepo/pull/79) [`c9f0b47`](https://github.com/gabroberge/lint-turborepo/commit/c9f0b47f2ce1f1f3bb774901a325f04cde076e9b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/require-injectable-decorator`, which reports a class without a decorator whose constructor has parameters when the project shows that Nest instantiates it: a module names it in `providers` or `controllers`, a provider object names it with `useClass`, or `@UseGuards()`, `@UseInterceptors()`, `@UsePipes()` or `@UseFilters()` names it. TypeScript emits no `design:paramtypes` for such a class, so Nest calls its constructor without arguments. The report goes on the class and names one place that instantiates it; a suggestion adds `@Injectable()`, or `@Controller()` for a controller, and its import. A constructor with a decorated parameter, a class that extends another and a class used only with `useFactory`, `useValue` or `useExisting` are not reported. `typescript` is loaded once a file has a class to check. It is an error in `recommended`.

- [#85](https://github.com/gabroberge/lint-turborepo/pull/85) [`c6c2ed1`](https://github.com/gabroberge/lint-turborepo/commit/c6c2ed118760f004df2796dfd7917b2eed4905c0) Thanks [@gabroberge](https://github.com/gabroberge)! - `require-route-guard` now reads the TypeScript project of the linted file and judges each handler without a guard by the applications that serve it. A provider under `APP_GUARD` in any module reached from the root module of an application, `useGlobalGuards()` called with a guard in its bootstrap code or in a setup function, and `@UseGuards()` on a class the controller extends, in any file, all cover the handler.

    A handler is reported when an application created with `NestFactory.create()` serves it without any guard, with a message that names the root module of that application. Each application is judged on its own, so a controller shared by two applications is reported for the one without a global guard. Nothing is reported when a module, the application instance or a base class cannot be read.

    A controller that no application of the project serves, and any file outside a TypeScript project, is checked as before. A controller that extends a class is no longer skipped when its application and its base classes can be read.

- [`809aee2`](https://github.com/gabroberge/lint-turborepo/commit/809aee24b8cf6cce6188cadebc1f584f628b3cd2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/require-route-guard`, which reports an HTTP handler when neither it nor its controller has `@UseGuards()` with a guard or a decorator listed in `guardDecorators` or `publicDecorators`. It is a warning, outside `recommended`, without a fix, for applications that guard their routes one by one.

- [#84](https://github.com/gabroberge/lint-turborepo/pull/84) [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `require-shutdown-hooks`, which reports an application created with `NestFactory.create()` or `NestFactory.createMicroservice()` that starts listening without a shutdown strategy for termination signals: Nest listens to no signal by default, so `SIGTERM` ends the process before `onModuleDestroy`, `beforeApplicationShutdown` and `onApplicationShutdown` run.

    An application is covered by `enableShutdownHooks()`, or by a `process.on()` / `process.once()` signal handler that always closes it, in the bootstrap code or in a function the application is passed to, including a function imported from another file of the TypeScript project. A `close()` that no signal leads to covers nothing. Hooks enabled only under a condition get a message of their own. Nothing is reported when the application leaves what the rule can follow.

    The rule warns by default, is not in `configs.recommended`, and suggests the `enableShutdownHooks()` call when the application is held by a variable and started in a statement of a block.

- [`428ab12`](https://github.com/gabroberge/lint-turborepo/commit/428ab120ff0a3bc61ba109d6e32f16b68200d0a1) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/require-testing-module-close`, which reports a testing module compiled with `Test.createTestingModule(…).compile()` that the file never closes, and one created in `beforeEach` but closed only in `afterAll`. It is a warning, outside `recommended`, without a fix, with the options `createAliases` and `closeAliases`.

- [`9e13a1e`](https://github.com/gabroberge/lint-turborepo/commit/9e13a1eb0b57959b31bf8ab351b06b88218d0a2a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/require-uploaded-file-validation`, which reports an `@UploadedFile()` or `@UploadedFiles()` parameter of a controller handler without a declared size protection: `limits.fileSize` on the Multer interceptor, or a `MaxFileSizeValidator`. `sizeLimit: "reception"` accepts the interceptor limit only, and `requireTypeValidation` also requires a `FileTypeValidator`. It is a warning, outside `recommended`, without a fix, with the options `validationPipes` and `validationDecorators` for custom pipes and decorators.

### Patch Changes

- [#75](https://github.com/gabroberge/lint-turborepo/pull/75) [`1f0c7b7`](https://github.com/gabroberge/lint-turborepo/commit/1f0c7b729f089dd4c0384dc8a33e9db20346f75a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the internals of a module index over the TypeScript program of a project, for rules to come. No rule uses it yet, so nothing changes in what the plugin reports. `typescript` becomes a peer dependency (`>=5.0`), loaded only once a rule asks for the index, and `@gabroberge/typescript-ast` and `@gabroberge/typescript-workspace` become dependencies.

- [`e097c15`](https://github.com/gabroberge/lint-turborepo/commit/e097c150156ba7bc3cc24afca85cd935dafa2ac2) Thanks [@gabroberge](https://github.com/gabroberge)! - `nestjs/ordered-routes` now resolves `@Controller` and the HTTP method decorators in their scope, as `nestjs/no-manual-field-instantiation` does: a local declaration that shadows the `@nestjs/common` import no longer counts as the NestJS decorator.
- Updated dependencies [[`fb6d060`](https://github.com/gabroberge/lint-turborepo/commit/fb6d0603d4e14e122d01afa90122a6d83de337c9), [`d498646`](https://github.com/gabroberge/lint-turborepo/commit/d498646fa741153eb84076b8a8cbf7b6a441c368), [`428ab12`](https://github.com/gabroberge/lint-turborepo/commit/428ab120ff0a3bc61ba109d6e32f16b68200d0a1), [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac), [`a9172b6`](https://github.com/gabroberge/lint-turborepo/commit/a9172b60b983d8883f9c39e56a9b4ac27ba7b10c), [`b2c3e44`](https://github.com/gabroberge/lint-turborepo/commit/b2c3e44bb478813a9550088522d887ac2bfd113c), [`a26a8d7`](https://github.com/gabroberge/lint-turborepo/commit/a26a8d7bd31dbf713839a168270770fce8a12b02), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`809aee2`](https://github.com/gabroberge/lint-turborepo/commit/809aee24b8cf6cce6188cadebc1f584f628b3cd2), [`e097c15`](https://github.com/gabroberge/lint-turborepo/commit/e097c150156ba7bc3cc24afca85cd935dafa2ac2), [`798318a`](https://github.com/gabroberge/lint-turborepo/commit/798318a464f757f5bf27539fcb5fcbcfafffa68e), [`c9f0b47`](https://github.com/gabroberge/lint-turborepo/commit/c9f0b47f2ce1f1f3bb774901a325f04cde076e9b), [`7f3ccf4`](https://github.com/gabroberge/lint-turborepo/commit/7f3ccf4350a2c8b0a02e2f3433ed6d91230136d7), [`5d4d08b`](https://github.com/gabroberge/lint-turborepo/commit/5d4d08b3bcc335b2dd7d4639e52dd5ca435d7239), [`bb38bd6`](https://github.com/gabroberge/lint-turborepo/commit/bb38bd6299137c441b237822d581832790fa8448), [`5a3362e`](https://github.com/gabroberge/lint-turborepo/commit/5a3362e53f3aad92f78eeb258586b54edbb93356), [`b13bd36`](https://github.com/gabroberge/lint-turborepo/commit/b13bd368db7899b270bbe21983ef8c10472a5579), [`ab0a5b5`](https://github.com/gabroberge/lint-turborepo/commit/ab0a5b56bb3a21e40a03e5d879ad4f862eaa649a), [`28b6377`](https://github.com/gabroberge/lint-turborepo/commit/28b63778aa668a7dcc33aab41c19b88d0017c12c), [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53), [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7), [`dbb84a1`](https://github.com/gabroberge/lint-turborepo/commit/dbb84a1d2968fc640f17f2c252f25ed72504da69), [`dca3f4d`](https://github.com/gabroberge/lint-turborepo/commit/dca3f4d93a05098413b3bb0cac352447e14e57d7), [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f), [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d), [`d52eaac`](https://github.com/gabroberge/lint-turborepo/commit/d52eaac3c4346b82f4e74a5e4b77b2c3a2f7ffe2), [`4f31265`](https://github.com/gabroberge/lint-turborepo/commit/4f312653d15c93011e6bee0ea74b1c96d4819709), [`11c436c`](https://github.com/gabroberge/lint-turborepo/commit/11c436c63c9341cec7002953a769789b3c8726aa), [`12e0707`](https://github.com/gabroberge/lint-turborepo/commit/12e0707d16bbc2ee1b9dffffb85d233224f14423), [`1f0c7b7`](https://github.com/gabroberge/lint-turborepo/commit/1f0c7b729f089dd4c0384dc8a33e9db20346f75a), [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090), [`0f4c891`](https://github.com/gabroberge/lint-turborepo/commit/0f4c8914f5a2deacf4a0879216a442a3fb2c96a0), [`aa57120`](https://github.com/gabroberge/lint-turborepo/commit/aa5712044fdf7b2320b081c6c83fdd35eef055e5), [`1d0b8aa`](https://github.com/gabroberge/lint-turborepo/commit/1d0b8aa4a84962ee8b728e34cde3058f9769f2a6), [`dad8128`](https://github.com/gabroberge/lint-turborepo/commit/dad8128e8e9b910d8c16f479b42a6879fb149b6f), [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53), [`ab4da99`](https://github.com/gabroberge/lint-turborepo/commit/ab4da9919e28c881652a14dff9171d53e99afb70), [`188c2ba`](https://github.com/gabroberge/lint-turborepo/commit/188c2ba1dffca0625d20b6d48122fdc10d7b1629), [`c2e13a9`](https://github.com/gabroberge/lint-turborepo/commit/c2e13a930baefb5909780cbb8c2672cefa678ed1)]:
    - @gabroberge/oxlint-estree@0.4.0
    - @gabroberge/typescript-ast@1.0.0
    - @gabroberge/typescript-workspace@0.1.0

## 0.2.2

### Patch Changes

- Updated dependencies [[`f8926a0`](https://github.com/gabroberge/lint-turborepo/commit/f8926a07a0edb8818156b27fa186bbdebfbc7596)]:
    - @gabroberge/oxlint-plugin@0.2.0

## 0.2.1

### Patch Changes

- [`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `classMemberName`, `dottedName`, `thisMemberNames`, `ownedStart`, `ownedRange`, `reorderRewrite`, `fieldsReadBy`, `keepsFieldReadOrder`, `instanceReferences`, `isInlineFunction` and `initializerCalleeName`.

    `nestjs/ordered-routes` now moves a comment at the end of a handler's last line with that handler, instead of with the next one.

- Updated dependencies [[`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826), [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826)]:
    - @gabroberge/oxlint-estree@0.3.0

## 0.2.0

### Minor Changes

- [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nestjs/no-manual-field-instantiation`: report instance fields of NestJS-managed classes initialized with `new`.

### Patch Changes

- Updated dependencies [[`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`080e760`](https://github.com/gabroberge/lint-turborepo/commit/080e7600a2cd3af57a240530d8cabd425e9413e4), [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`ddc518e`](https://github.com/gabroberge/lint-turborepo/commit/ddc518ec269d9285c04c73d9a8c03571796ae09c), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530), [`b39c344`](https://github.com/gabroberge/lint-turborepo/commit/b39c344b2a02754eb2642ee0b5cff509ab3d4000), [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f), [`dc764b4`](https://github.com/gabroberge/lint-turborepo/commit/dc764b479703d9e900576f07f3695660fb163f0c), [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b), [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530)]:
    - @gabroberge/oxlint-estree@0.2.0

## 0.1.2

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the NestJS plugin.
- Updated dependencies [[`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae), [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae)]:
    - @gabroberge/oxlint-estree@0.1.2
    - @gabroberge/oxlint-plugin@0.1.2

## 0.1.1

### Patch Changes

- [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the NestJS plugin and the `ordered-routes` rule.
- Updated dependencies [[`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699), [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699)]:
    - @gabroberge/oxlint-estree@0.1.1
    - @gabroberge/oxlint-plugin@0.1.1

## 0.1.0

### Minor Changes

- [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc) Thanks [@gabroberge](https://github.com/gabroberge)! - Add the initial NestJS lint rules.

    - `ordered-routes` — require controller handlers to be ordered by HTTP method, then by path specificity, so static routes are not shadowed

### Patch Changes

- Updated dependencies [[`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc), [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc)]:
    - @gabroberge/oxlint-estree@0.1.0
    - @gabroberge/oxlint-plugin@0.1.0
