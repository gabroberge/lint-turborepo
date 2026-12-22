---
"@gabroberge/typescript-ast": major
---

`@gabroberge/typescript-ast` no longer loads its own TypeScript. `typescript` is now a peer dependency, and every helper that needs the compiler API at run time takes the TypeScript instance as its first argument: `classDeclarationOf`, `classFrom`, `hasModifier`, `isExported`, `isStatic`, `propertyName`, `sourceFrom` and `unwrapExpression`. This is a breaking change.

New helpers: `classDeclarations`, `computedKeySymbols`, `declaringTypeAlias`, `isDeclaredInPackage`, `unionConstituents`, and the `TypeScript` type.
