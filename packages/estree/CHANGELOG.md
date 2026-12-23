# @gabroberge/oxlint-estree

## 0.4.1

### Patch Changes

- Publish `compareText` and `compareEnglish`, which 0.4.0 announced but did not contain. `moduleSource`, which 0.4.0 exported by mistake, is gone.

## 0.4.0

### Minor Changes

- [#81](https://github.com/gabroberge/lint-turborepo/pull/81) [`fb6d060`](https://github.com/gabroberge/lint-turborepo/commit/fb6d0603d4e14e122d01afa90122a6d83de337c9) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `arrayElementRemovalRange`, the text to delete so an element leaves its array literal with one comma, read from the tokens around it; `arrayPropertyInsertion`, the position and text that append an element to the array a property of an object literal holds, or add that property when the object does not set it; and `declaredClass`, the class of the file that alone binds a name where it is written.

- [`d498646`](https://github.com/gabroberge/lint-turborepo/commit/d498646fa741153eb84076b8a8cbf7b6a441c368) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `arrayPropertyKey`, the static key of the object property whose array literal lists a node as an element, through transparent wrappers.

- [`428ab12`](https://github.com/gabroberge/lint-turborepo/commit/428ab120ff0a3bc61ba109d6e32f16b68200d0a1) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `calledName`, the name of the function or method a call is made by, and `wrappingAwaitedExpression`, the outermost expression that only wraps a node through transparent wrappers and `await`.

- [#89](https://github.com/gabroberge/lint-turborepo/pull/89) [`882e46e`](https://github.com/gabroberge/lint-turborepo/commit/882e46e9a3371fa3eb4117139167d02ce2c930ac) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `compareEnglish`, which compares two strings in English collation whatever the locale of the machine.

- [#88](https://github.com/gabroberge/lint-turborepo/pull/88) [`a9172b6`](https://github.com/gabroberge/lint-turborepo/commit/a9172b60b983d8883f9c39e56a9b4ac27ba7b10c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `compareText`, which compares two strings in code unit order whatever the locale.

- [`b2c3e44`](https://github.com/gabroberge/lint-turborepo/commit/b2c3e44bb478813a9550088522d887ac2bfd113c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `constantString`, the string an expression evaluates to when it is built from string literals, template literals, `+` concatenations and `const` declarations of the same file, and `constantInitializer`, the initializer of the `const` a name refers to.

- [`a26a8d7`](https://github.com/gabroberge/lint-turborepo/commit/a26a8d7bd31dbf713839a168270770fce8a12b02) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `declaredAnnotation`, the type annotation written where a name or a `this.name` is declared: a variable, a parameter, or a field of the enclosing class, a parameter property included. Add `importedType`, the module and exported name a type name reads through an import, type-only or not.

- [#84](https://github.com/gabroberge/lint-turborepo/pull/84) [`c2daa17`](https://github.com/gabroberge/lint-turborepo/commit/c2daa1794411e4bd531eef32bbdeeb26c7e069e7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `declaredFunction`, the function of the file a name refers to where it is written: a function declaration with a body, or the function a `const` is initialized with.

- [`809aee2`](https://github.com/gabroberge/lint-turborepo/commit/809aee24b8cf6cce6188cadebc1f584f628b3cd2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `decoratorName`, the name a decorator is written with: `X` for `@X`, `@X()` and `@ns.X()`.

- [`e097c15`](https://github.com/gabroberge/lint-turborepo/commit/e097c150156ba7bc3cc24afca85cd935dafa2ac2) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `referencedImport`, the import an identifier refers to where it is written, `importedValue`, the module and exported name that `X` or `ns.X` reads through a value import, and `decoratorArguments`, the arguments a decorator passes.

- [`798318a`](https://github.com/gabroberge/lint-turborepo/commit/798318a464f757f5bf27539fcb5fcbcfafffa68e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isParameterOf`, whether an identifier refers to a parameter of a function where it is written, with no closer declaration shadowing it. `rootCallee` now returns an expression when it is given one.

- [#79](https://github.com/gabroberge/lint-turborepo/pull/79) [`c9f0b47`](https://github.com/gabroberge/lint-turborepo/commit/c9f0b47f2ce1f1f3bb774901a325f04cde076e9b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `namedImportInsertion`, the position and text that make a file import a value by name from a module: the name added to the named specifiers of an existing value import of that module, or a new declaration after the last import. `null` when the file already imports it.

- [`7f3ccf4`](https://github.com/gabroberge/lint-turborepo/commit/7f3ccf4350a2c8b0a02e2f3433ed6d91230136d7) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `decoratorRemovalRange`, a decorator with the whitespace after it, and `importSpecifierRemovalRange`, the text to delete so a named specifier leaves its import: the specifier with one comma, the braces beside a default import, or the whole declaration when it imports nothing else.

- [`5d4d08b`](https://github.com/gabroberge/lint-turborepo/commit/5d4d08b3bcc335b2dd7d4639e52dd5ca435d7239) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isGlobalReference`, whether an identifier reads a global where it is written, with no declaration of the file binding its name, and `returnedExpressions`, what a function returns from its own body, nested functions excluded.

- [`bb38bd6`](https://github.com/gabroberge/lint-turborepo/commit/bb38bd6299137c441b237822d581832790fa8448) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isTypeOnlyImport`, whether an import binding comes from `import type` or an inline `type` specifier, `importTypeKeywordRange`, the `type` keyword of an `import type` declaration with the whitespace after it, and `typeNameRoot`, the identifier a type name starts with.

## 0.3.0

### Minor Changes

- [`93a1483`](https://github.com/gabroberge/lint-turborepo/commit/93a1483133f23a33311ed858be5413fa9237c84e) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `classMemberName`, `dottedName`, `thisMemberNames`, `ownedStart`, `ownedRange`, `reorderRewrite`, `fieldsReadBy`, `keepsFieldReadOrder`, `instanceReferences`, `isInlineFunction` and `initializerCalleeName`.

    `nestjs/ordered-routes` now moves a comment at the end of a handler's last line with that handler, instead of with the next one.

- [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `offsetPosition`, the 1-based line and column of an offset in a text.

- [`99b338d`](https://github.com/gabroberge/lint-turborepo/commit/99b338dd59923b22d8ee31d989ad124e8e478826) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `staticProperties`, the `key: value` properties of an object literal whose key is static.

## 0.2.0

### Minor Changes

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lastFunctionArgument`, the last function written inline as an argument of a call, `expressionArgument`, a call argument as an expression when it is present and not spread, `callOfArgument`, the call that receives a node as an argument, `callbackCall`, the call that receives a function as its callback, and `rootCallee`, the node a callee starts from past member access and nested calls.

- [`080e760`](https://github.com/gabroberge/lint-turborepo/commit/080e7600a2cd3af57a240530d8cabd425e9413e4) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `hasLineDirective`, `endOfLineComments` and `keepLineBreak`, for fixes that move or remove code around comments, `functionKeywords`, the keywords that open a function, and `asArray`.

- [`e02e614`](https://github.com/gabroberge/lint-turborepo/commit/e02e6146e5df345141bd28e677b200f753c1d093) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `decoratorTarget`, `namespacedIdentifierName`, `importBinding` and `variableInScope`.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `enclosingFunctions`, the functions that contain a node, innermost first.

- [`ddc518e`](https://github.com/gabroberge/lint-turborepo/commit/ddc518ec269d9285c04c73d9a8c03571796ae09c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lineStartOf`, `indentOf`, `listItemRemovalRange`, `namedSpecifiers`, `defaultSpecifier`, `inlineTypeSpecifiers` and `inlineTypeKeywordRange`.

- [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isWrittenFromNestedFunction`, whether a function other than the one that declares a variable assigns it.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lineIndent`, the whitespace before a node on its line, or `null` when code comes first.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nonComputedMemberName`, the property name of a dotted member access, `annotatedTypeName`, the name of the type a binding or field is annotated with, and `staticStringElements`, every element of an array literal with its static string value.

- [`b39c344`](https://github.com/gabroberge/lint-turborepo/commit/b39c344b2a02754eb2642ee0b5cff509ab3d4000) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `ownedLineStart`, the start of a node together with the comments directly above it.

- [`bdf6951`](https://github.com/gabroberge/lint-turborepo/commit/bdf69517359769dd42acbdabb69c5b904514b45f) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `staticMemberName`, the property a member access reads when it is static, `functionBodyNodes`, the nodes a function runs at its top level, and `callsInChain`, the calls of a member chain from the outermost.

- [`dc764b4`](https://github.com/gabroberge/lint-turborepo/commit/dc764b479703d9e900576f07f3695660fb163f0c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `statementList`, `followingStatement`, `soleStatement` and `isReadWithin`.

- [`4d22fb3`](https://github.com/gabroberge/lint-turborepo/commit/4d22fb3d38349c8c36267632a022f44949bb169b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `staticValueKey`, a canonical key for a statically known value, and `isGlobalUndefined`, whether a scope sees the global `undefined`.

- [`cf2709c`](https://github.com/gabroberge/lint-turborepo/commit/cf2709c96dd2f377405d7be55db51f4386990530) Thanks [@gabroberge](https://github.com/gabroberge)! - A `traverse` visitor can return `"stop"` to end the whole walk.

## 0.1.2

### Patch Changes

- [`7182299`](https://github.com/gabroberge/lint-turborepo/commit/718229972b3a2d100e46c7bf28400c2dedb7a0ae) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the ESTree helpers.

## 0.1.1

### Patch Changes

- [`b5fe2e2`](https://github.com/gabroberge/lint-turborepo/commit/b5fe2e2d716288f48d6ebccbf6491e11429e8699) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the ESTree helpers for names, ranges, shapes, and traversal.

## 0.1.0

### Minor Changes

- [`77ee120`](https://github.com/gabroberge/lint-turborepo/commit/77ee1206081e6bfe22b8e3b5f89c18d0ec8e15bc) Thanks [@gabroberge](https://github.com/gabroberge)! - Add ESTree helpers for names, ranges, function nodes, side-effect-free shapes, and tree traversal.
