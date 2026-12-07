---
"@gabroberge/oxlint-estree": minor
---

Add `lastFunctionArgument`, the last function written inline as an argument of a call, `expressionArgument`, a call argument as an expression when it is present and not spread, `staticStringElements`, every element of an array literal with its static string value, `enclosingFunctions`, the functions that contain a node, `callOfArgument`, the call that receives a node as an argument, `callbackCall`, the call that receives a function as its callback, `nonComputedMemberName`, the property name of a dotted member access, `lineIndent`, the whitespace before a node on its line, `annotatedTypeName`, the name of the type a binding or field is annotated with, and `rootCallee`, the node a callee starts from past member access and nested calls. A `traverse` visitor can return `"stop"` to end the whole walk.
