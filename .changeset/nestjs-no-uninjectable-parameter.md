---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-uninjectable-parameter`, which reports a constructor parameter, or a property under `@Inject()` without a token, of a class managed by Nest when the metadata `tsc` emits for its annotation is not a class: an interface, a type alias (an alias of a class included), a union or an intersection, a primitive, a function, array or object type, `any`, `unknown`, or no annotation. The rule decides from the form of the annotation and asks the type checker only what the name of a type reference is declared as. It reports only in a `tsconfig.json` project that enables both `emitDecoratorMetadata` and `experimentalDecorators`; `typescript` is loaded once a managed class has a parameter or property to check. `Dep | null` and `Dep | undefined` are not reported. It is an error in `recommended`.
