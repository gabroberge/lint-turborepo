# @gabroberge/oxlint-estree

## 0.2.0

### Minor Changes

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lastFunctionArgument`, the last function written inline as an argument of a call, `expressionArgument`, a call argument as an expression when it is present and not spread, `callOfArgument`, the call that receives a node as an argument, `callbackCall`, the call that receives a function as its callback, and `rootCallee`, the node a callee starts from past member access and nested calls.

- [#19](https://github.com/gabroberge/lint-turborepo/pull/19) [`9f99447`](https://github.com/gabroberge/lint-turborepo/commit/9f9944725b4f5f98b99bf79e9c5bd6bcd83dc05b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `hasLineDirective`, `endOfLineComments` and `keepLineBreak`, for fixes that move or remove code around comments, `functionKeywords`, the keywords that open a function, and `asArray`.

- [#29](https://github.com/gabroberge/lint-turborepo/pull/29) [`069e60b`](https://github.com/gabroberge/lint-turborepo/commit/069e60b02f43098ce25276990b016d050eba58ea) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `decoratorTarget`, `namespacedIdentifierName`, `importBinding` and `variableInScope`.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `enclosingFunctions`, the functions that contain a node, innermost first.

- [#14](https://github.com/gabroberge/lint-turborepo/pull/14) [`5d912a9`](https://github.com/gabroberge/lint-turborepo/commit/5d912a9cf192ef3c042fd99f1b05dee1c34ced8f) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lineStartOf`, `indentOf`, `listItemRemovalRange`, `namedSpecifiers`, `defaultSpecifier`, `inlineTypeSpecifiers` and `inlineTypeKeywordRange`.

- [#31](https://github.com/gabroberge/lint-turborepo/pull/31) [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `isWrittenFromNestedFunction`, whether a function other than the one that declares a variable assigns it.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `lineIndent`, the whitespace before a node on its line, or `null` when code comes first.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `nonComputedMemberName`, the property name of a dotted member access, `annotatedTypeName`, the name of the type a binding or field is annotated with, and `staticStringElements`, every element of an array literal with its static string value.

- [#15](https://github.com/gabroberge/lint-turborepo/pull/15) [`8e08db6`](https://github.com/gabroberge/lint-turborepo/commit/8e08db61167e2e77a85d12b05c4022bd61a3c6d9) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `ownedLineStart`, the start of a node together with the comments directly above it.

- [#31](https://github.com/gabroberge/lint-turborepo/pull/31) [`21d5421`](https://github.com/gabroberge/lint-turborepo/commit/21d5421dc8d83a8ef173b5269801936679f89904) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `staticMemberName`, the property a member access reads when it is static, `functionBodyNodes`, the nodes a function runs at its top level, and `callsInChain`, the calls of a member chain from the outermost.

- [#28](https://github.com/gabroberge/lint-turborepo/pull/28) [`f1a98e8`](https://github.com/gabroberge/lint-turborepo/commit/f1a98e8c08364a6e1bdbe79fbd9457e5d73cc13a) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `statementList`, `followingStatement`, `soleStatement` and `isReadWithin`.

- [#30](https://github.com/gabroberge/lint-turborepo/pull/30) [`4a1126f`](https://github.com/gabroberge/lint-turborepo/commit/4a1126f2611c50d0ca4f4f2ef05bf26165478a6c) Thanks [@gabroberge](https://github.com/gabroberge)! - Add `staticValueKey`, a canonical key for a statically known value, and `isGlobalUndefined`, whether a scope sees the global `undefined`.

- [#36](https://github.com/gabroberge/lint-turborepo/pull/36) [`1a6bbf1`](https://github.com/gabroberge/lint-turborepo/commit/1a6bbf16cbaa7dc05c6137d2b2a98fb39d9c12e3) Thanks [@gabroberge](https://github.com/gabroberge)! - A `traverse` visitor can return `"stop"` to end the whole walk.

## 0.1.2

### Patch Changes

- [`4d0d56f`](https://github.com/gabroberge/lint-turborepo/commit/4d0d56f7678b30d2b8003e556e23752b6397cc3b) Thanks [@gabroberge](https://github.com/gabroberge)! - Add npm keywords for the ESTree helpers.

## 0.1.1

### Patch Changes

- [`fa0d155`](https://github.com/gabroberge/lint-turborepo/commit/fa0d155f9bd058da5d228c0dab1915fd61a16ed1) Thanks [@gabroberge](https://github.com/gabroberge)! - Document the ESTree helpers for names, ranges, shapes, and traversal.

## 0.1.0

### Minor Changes

- [`0aecbae`](https://github.com/gabroberge/lint-turborepo/commit/0aecbaefc8aa8004eae906749846fcc0ab33f234) Thanks [@gabroberge](https://github.com/gabroberge)! - Add ESTree helpers for names, ranges, function nodes, side-effect-free shapes, and tree traversal.
