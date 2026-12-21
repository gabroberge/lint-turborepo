# @gabroberge/oxlint-estree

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
