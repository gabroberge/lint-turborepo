# @gabroberge/typescript-ast

## 1.0.0

### Major Changes

- [`950f015`](https://github.com/gabroberge/lint-turborepo/commit/950f0159d6bb687fc3ddc5be0e9acd4b83eeb00f) Thanks [@gabroberge](https://github.com/gabroberge)! - `@gabroberge/typescript-ast` no longer loads its own TypeScript. `typescript` is now a peer dependency, and every helper that needs the compiler API at run time takes the TypeScript instance as its first argument: `classDeclarationOf`, `classFrom`, `hasModifier`, `isExported`, `isStatic`, `propertyName`, `sourceFrom` and `unwrapExpression`. This is a breaking change.

    New helpers: `classDeclarations`, `computedKeySymbols`, `declaringTypeAlias`, `isDeclaredInPackage`, `unionConstituents`, and the `TypeScript` type.

### Minor Changes

- [`5a3362e`](https://github.com/gabroberge/lint-turborepo/commit/5a3362e53f3aad92f78eeb258586b54edbb93356) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isSubscribable` and `isThenable`, which tell whether a value of a type has a callable `subscribe` or `then` member, as an `Observable` or a `Promise` does.

- [#78](https://github.com/gabroberge/lint-turborepo/pull/78) [`b13bd36`](https://github.com/gabroberge/lint-turborepo/commit/b13bd368db7899b270bbe21983ef8c10472a5579) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `awaitedReturnType`, the declared or inferred return type of a function with promises unwrapped as `await` unwraps them, and `isVoidOrUndefined`, which tells a type whose only value is `undefined`.

- [`ab0a5b5`](https://github.com/gabroberge/lint-turborepo/commit/ab0a5b56bb3a21e40a03e5d879ad4f862eaa649a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `extendedDeclarations`, which gives the declarations of what a class extends through its imports, and `accessesThisDynamically`, which tells whether code reads or writes a member of `this` by a non-literal key.

- [`28b6377`](https://github.com/gabroberge/lint-turborepo/commit/28b63778aa668a7dcc33aab41c19b88d0017c12c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `inheritsMember`, which tells whether a class extends or implements a type that has a member of a given name, and `propertyAccessNames`, which gives the names that the property accesses under a node read or write.

- [#80](https://github.com/gabroberge/lint-turborepo/pull/80) [`97f4e29`](https://github.com/gabroberge/lint-turborepo/commit/97f4e29ccb4183997c62e1ad500b2483da120d53) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `declarationReferences`, which gives the identifiers of a set of source files that refer to a declaration, outside the declaration itself, and `exportsSymbol`, which tells whether a module exports a symbol under any name, re-exports followed.

- [#84](https://github.com/gabroberge/lint-turborepo/pull/84) [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `declaredFunction`, which gives the function with a body a name refers to, in whichever file declares it: a function declaration, or the function a `const` is initialized with.

- [`dbb84a1`](https://github.com/gabroberge/lint-turborepo/commit/dbb84a1d2968fc640f17f2c252f25ed72504da69) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `deprecationOf`, which gives the `@deprecated` tag of what a symbol declares, and the `Deprecation` type.

- [#77](https://github.com/gabroberge/lint-turborepo/pull/77) [`dca3f4d`](https://github.com/gabroberge/lint-turborepo/commit/dca3f4d93a05098413b3bb0cac352447e14e57d7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `innermostAt`, which gives what a picker returns for the innermost node that covers a position, among a node and its descendants.

- [`58aef86`](https://github.com/gabroberge/lint-turborepo/commit/58aef86c7f75fda1717df21d8222dfd3d3021d7d) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isAnyOrUnknown`, which tells whether any value can be given to a type: `any`, `unknown`, or the type TypeScript gives a name it could not resolve.

- [`d52eaac`](https://github.com/gabroberge/lint-turborepo/commit/d52eaac3c4346b82f4e74a5e4b77b2c3a2f7ffe2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isAny`, which tells whether a type is `any`. The type TypeScript gives a name it could not resolve also carries the `any` flag, and is not reported as `any`.

- [`4f31265`](https://github.com/gabroberge/lint-turborepo/commit/4f312653d15c93011e6bee0ea74b1c96d4819709) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isNullable`, which tells whether a value of a type may be `null` or `undefined`, and `hasStrictNullChecks`, which tells whether compiler options enable `strictNullChecks`.

- [`11c436c`](https://github.com/gabroberge/lint-turborepo/commit/11c436c63c9341cec7002953a769789b3c8726aa) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isOpaque`, which tells whether a type holds `any`, `unknown`, a type parameter or `never`, and so says too little to judge its values.

- [`12e0707`](https://github.com/gabroberge/lint-turborepo/commit/12e0707d16bbc2ee1b9dffffb85d233224f14423) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isCallable`, `isMutableProperty` and `isReadonlyMapped`: whether a value of a type can be called, whether a symbol is a property or a variable that can be assigned again, and whether a type is a mapped type that makes its properties `readonly`.

- [#75](https://github.com/gabroberge/lint-turborepo/pull/75) [`1f0c7b7`](https://github.com/gabroberge/lint-turborepo/commit/1f0c7b729f089dd4c0384dc8a33e9db20346f75a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `resolvedSymbol`, `importedValue`, `constantInitializer`, `constantString`, `staticProperties` and `returnedExpressions`: the symbol a name refers to with imports followed, the import a name reads through, the initializer and the string value of a `const` of any file, the static properties of an object literal, and what a function returns.

- [`2ef5f11`](https://github.com/gabroberge/lint-turborepo/commit/2ef5f11ca0d168228b946c3710fea8930a732090) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `parameterTypeAt`, which gives the type of the parameter that receives the argument at an index of a call resolved to a signature, the element type of a rest parameter included.

- [`0f4c891`](https://github.com/gabroberge/lint-turborepo/commit/0f4c8914f5a2deacf4a0879216a442a3fb2c96a0) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `stringificationOf`, which gives the kinds of values of a type whose conversion to a string is not useful text: an object without a `toString` of its own, a function, `null` and `undefined`. Add the `Stringification` and `PoorStringKind` types.

- [`aa57120`](https://github.com/gabroberge/lint-turborepo/commit/aa5712044fdf7b2320b081c6c83fdd35eef055e5) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `truthinessOf`, which gives the kinds of falsy and truthy values a type holds, and the `Truthiness` and `ValueKind` types.

- [`1d0b8aa`](https://github.com/gabroberge/lint-turborepo/commit/1d0b8aa4a84962ee8b728e34cde3058f9769f2a6) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `unitTypesOf`, which gives the unit types a type is the finite union of, such as the literals of a union, the members of an enum, `true` and `false`, `null` and `undefined`, or `null` when the type is open.

## 0.1.2

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the TypeScript AST helpers.

## 0.1.1

### Patch Changes

- [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the TypeScript AST helpers for classes, modifiers, and source parsing.

## 0.1.0

### Minor Changes

- [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc) Thanks [@gabroberge](https://github.com/gabroberge)! - Add TypeScript AST helpers for class declarations, modifiers, property names, and source parsing.
