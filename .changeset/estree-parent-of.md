---
"@gabroberge/oxlint-estree": minor
---

Add `parentOf`, the parent of a node or `null` for a root, whether the linter set the root's `parent` to `null` or left it unset. The helpers that walk up the tree (`enclosingFunctions`, `callOfArgument`, `instanceClass`, `arrayPropertyKey`, `wrappingAwaitedExpression`) now end on both.
