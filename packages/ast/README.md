# @gabroberge/typescript-ast

TypeScript compiler-API helpers for class declarations, modifiers, property names, types, symbols, and snippet parsing.

## Install

```bash
npm install @gabroberge/typescript-ast typescript
```

`typescript` is a peer dependency. The package never loads it: a helper that needs the compiler API at run time takes the TypeScript instance as its first argument, so the nodes, types and symbols it reads are checked with the instance that made them.

## Usage

```ts
import { classFrom, isExported, isStatic, propertyName } from "@gabroberge/typescript-ast";
import ts from "typescript";

const node = classFrom(ts, "export class Example { static flag = true; }");
const flag = node.members[0];

isExported(ts, node);
isStatic(ts, flag);
propertyName(ts, flag.name);
```

## Exports

| Export                    | Role                                                               |
| ------------------------- | ------------------------------------------------------------------ |
| `TypeScript`              | The type of a TypeScript instance, `typeof import("typescript")`   |
| `sourceFrom`              | Parse a TypeScript snippet into a source file                      |
| `classDeclarationOf`      | The first class declaration in a source file, or `null`            |
| `classDeclarations`       | Every class declaration of a source file, nested ones included     |
| `classFrom`               | The class in a snippet, or throw                                   |
| `hasModifier`             | Whether a node has a given modifier                                |
| `isExported`              | Whether a node is exported                                         |
| `isStatic`                | Whether a member is `static`                                       |
| `propertyName`            | A static property name, `"computed"`, or `null`                    |
| `unwrapExpression`        | Strip grouping and other transparent wrappers                      |
| `unionConstituents`       | The constituents of a union type, or the type itself               |
| `unitTypesOf`             | The unit types a type is the finite union of, or `null`            |
| `truthinessOf`            | The kinds of falsy and truthy values a type holds                  |
| `stringificationOf`       | The kinds of values of a type that do not stringify to useful text |
| `computedKeySymbols`      | The symbols that key a property written with a computed name       |
| `deprecationOf`           | The `@deprecated` tag of what a symbol declares, or `null`         |
| `isAny`                   | Whether a type is `any`, not the type of an unresolved name        |
| `isAnyOrUnknown`          | Whether any value can be given to a type                           |
| `isCallable`              | Whether a value of a type can be called                            |
| `isNullable`              | Whether a value of a type may be `null` or `undefined`             |
| `isOpaque`                | Whether a type tells too little to judge the values it holds       |
| `hasStrictNullChecks`     | Whether compiler options enable `strictNullChecks`                 |
| `isSubscribable`          | Whether a value of a type has a callable `subscribe` member        |
| `isThenable`              | Whether a value of a type has a callable `then` member             |
| `parameterTypeAt`         | The type of the parameter that receives the argument at an index   |
| `isReadonlyMapped`        | Whether a type is a mapped type that makes properties `readonly`   |
| `isMutableProperty`       | Whether a symbol is a property or variable assignable again        |
| `declaringTypeAlias`      | The type alias that writes a call signature, or `undefined`        |
| `isDeclaredInPackage`     | Whether a node is written in a file of an installed package        |
| `inheritsMember`          | Whether a class extends or implements a type with a member name    |
| `extendedDeclarations`    | The declarations of what a class extends, imports resolved         |
| `accessesThisDynamically` | Whether code reads or writes `this[key]` with a non-literal key    |
| `propertyAccessNames`     | The names that the property accesses under a node read or write    |
| `resolvedSymbol`          | The symbol a name refers to, imports and re-exports followed       |
| `importedValue`           | The module and exported name a name reads through a value import   |
| `constantInitializer`     | The initializer of the `const` a name refers to, in any file       |
| `constantString`          | The string an expression always evaluates to, or `null`            |
| `staticProperties`        | The `key: value` properties of an object literal with a static key |
| `returnedExpressions`     | What a function returns, nested functions left out                 |
| `innermostAt`             | What a picker gives for the innermost node that covers a position  |
| `awaitedReturnType`       | The return type of a function, inferred or not, promises unwrapped |
| `isVoidOrUndefined`       | Whether the only value of a type is `undefined`                    |
| `declarationReferences`   | The identifiers of some source files that refer to a declaration   |
| `exportsSymbol`           | Whether a module exports a symbol, re-exports followed             |
| `declaredFunction`        | The function with a body a name refers to, in any file, or `null`  |

`unionConstituents`, `hasStrictNullChecks`, `awaitedReturnType`, `innermostAt`, `isAny`, `isCallable`, `isDeclaredInPackage`, `isSubscribable` and `isThenable` only read what they are given and take no TypeScript instance.
