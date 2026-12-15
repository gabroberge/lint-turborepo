# @gabroberge/oxlint-estree

ESTree helpers used by the lint plugins: names, ranges, function nodes, side-effect-free shapes, and tree walks.

It also holds the few plain helpers that several plugins need at runtime, such as `asArray` and the text comparison. It is not a general utility library: a helper belongs here only when plugins share it.

## Install

```bash
npm install @gabroberge/oxlint-estree
```

## Usage

```ts
import { staticString, traverse, unwrapExpression } from "@gabroberge/oxlint-estree";

const name = staticString(node);
traverse(program, (child) => {
	const expression = unwrapExpression(child);
	return undefined;
});
```

## Exports

### Names

| Export                                         | Role                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| `annotatedTypeName`                            | The name of the type a binding or field is annotated with           |
| `bindsName`                                    | Whether a binding introduces a name                                 |
| `classMemberName`                              | `x` or `#x` for a class member key or member access, if static      |
| `decoratorArguments`                           | The arguments of `@X(a, b)`, or none for `@X`                       |
| `decoratorName`                                | `X` for `@X`, `@X()` and `@ns.X()`, otherwise `null`                |
| `decoratorRemovalRange`                        | A decorator with the whitespace after it, for removing it           |
| `decoratorTarget`                              | The callee of `@X()`, or `X` itself for `@X`                        |
| `dottedName`                                   | `a` or `a.b` as written (non-computed, one level), otherwise `null` |
| `exportedName`                                 | The exported name of a specifier                                    |
| `identifierName`                               | The text of an identifier                                           |
| `namespacedIdentifierName`                     | `B` for `B` or `ns.B` (non-computed, one level), otherwise `null`   |
| `nonComputedMemberName`                        | The property of a dotted member access, or `null` when computed     |
| `staticKey`                                    | A static property key                                               |
| `staticMemberName`                             | The property a member access reads, if static                       |
| `staticProperties` / `StaticProperty`          | The `key: value` properties of an object literal with a static key  |
| `staticString`                                 | A string literal or expression-free template                        |
| `staticStringElements` / `StaticStringElement` | Every element of an array literal with its static string, or `null` |
| `staticTextMatches`                            | Whether static text equals a value                                  |
| `thisMemberNames`                              | The class members a node reads through `this`                       |
| `typeNameRoot`                                 | The identifier a type name starts with, `a` in `a.B`, or `null`     |
| `typeReferenceName`                            | The name of a type reference                                        |

### Ranges and unwrap

| Export                      | Role                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| `startOf` / `endOf`         | Bounds of a ranged node                                                                    |
| `lineStartOf`               | The offset where the line containing an offset starts                                      |
| `offsetPosition`            | The 1-based line and column of an offset in a text                                         |
| `indentOf`                  | The spaces and tabs before a node on its line, or `""`                                     |
| `lineIndent`                | The whitespace before a node on its line, or `null` when code comes first                  |
| `ownedLineStart`            | Where a node starts with the comments directly above it, snapped to the start of that line |
| `ownedStart`                | Where a node starts with its own leading comments, past the previous token's line          |
| `ownedRange`                | The text a node takes when it moves: from `ownedStart` to the end of its line comments     |
| `Ranged`                    | Something with `range`                                                                     |
| `unwrapExpression`          | Strip grouping and other transparent wrappers                                              |
| `unwrapAwaitedExpression`   | Also unwrap `await`                                                                        |
| `wrappingAwaitedExpression` | The outermost expression that only wraps a node, through wrappers and `await`              |

### Imports and lists

| Export                              | Role                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `namedSpecifiers`                   | The `{ … }` specifiers of an import                                                       |
| `importBinding`                     | The import declaration and specifier that solely declare a scope variable, or `null`      |
| `referencedImport`                  | The import an identifier refers to where it is written, or `null` when shadowed           |
| `importedValue` / `ImportedValue`   | The module and exported name `X` or `ns.X` reads through a value import, or `null`        |
| `importedType`                      | The module and exported name a type name reads through an import, type-only or not        |
| `defaultSpecifier`                  | The default specifier of an import, or `null`                                             |
| `inlineTypeSpecifiers`              | The named specifiers written with an inline `type`                                        |
| `inlineTypeKeywordRange`            | The inline `type` keyword of an import or export specifier, with the whitespace after it  |
| `importTypeKeywordRange`            | The `type` keyword of an `import type` declaration, with the whitespace after it          |
| `moduleSource` / `ModuleSourceNode` | The string literal specifier of an import or re-export, or `null`                         |
| `isTypeOnlyImport`                  | Whether an import binding comes from `import type` or an inline `type` specifier          |
| `importSpecifierRemovalRange`       | The range that removes a named specifier, or its declaration when it imports nothing else |
| `namedImportInsertion`              | The position and text that make a file import a value by name, or `null` when it does     |
| `asArray`                           | The value itself when it is an array, otherwise an array that holds it                    |
| `arrayPropertyKey`                  | The static key of the property whose array literal lists a node, or `null`                |
| `listItemRemovalRange`              | The range that removes one item and one comma from a comma-separated list                 |
| `arrayElementRemovalRange`          | The range that removes an element of an array literal with one comma, read from tokens    |
| `arrayPropertyInsertion`            | The position and text that append an element to the array a property of an object holds   |
| `reorderRewrite`                    | One replacement that writes consecutive nodes as ordered groups split by blank lines      |

### Text

| Export           | Role                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| `compareEnglish` | Compare two strings in English collation, whatever the locale of the machine         |
| `compareText`    | Compare two strings in code unit order, so uppercase sorts first whatever the locale |

### Comments

| Export              | Role                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `endOfLineComments` | Where a node's line ends: after the node, or after the comments that follow it on that line                                        |
| `hasLineDirective`  | Whether a line-scoped suppression (`eslint-`/`oxlint-disable-line`, `-next-line`, `@ts-expect-error`, `@ts-ignore`) touches a node |
| `keepLineBreak`     | A removal range moved to the next line when it would otherwise comment out code after a line comment                               |

### Shape

| Export                                          | Role                                                                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `areIdenticalSafeExpressions`                   | Two expressions that are the same and side-effect-free                                        |
| `isCopyableReference` / `isCopyableReferenceTo` | A reference that can be compared by identity                                                  |
| `isSideEffectFree`                              | An expression that does not run code                                                          |
| `sameLiteral` / `sameSafeShape`                 | Literal or shape equality that is safe to compare                                             |
| `staticValueKey`                                | A canonical key for a static value, or `null`                                                 |
| `constantString`                                | The string an expression built from literals and `const`s of the file evaluates to, or `null` |

### Statements and scope

| Export                        | Role                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `statementList`               | The statements a node holds directly: a program, block, static block, module or case |
| `followingStatement`          | The statement right after another in its statement list, if any                      |
| `soleStatement`               | The only statement of a branch, with or without braces, or `null`                    |
| `isReadWithin`                | Whether a scope variable is read anywhere inside a node                              |
| `fieldsReadBy`                | The fields among a list that a field's initializer reads through `this`              |
| `keepsFieldReadOrder`         | Whether reordering class fields keeps each `this` read between them on the same side |
| `instanceReferences`          | The `this` and `super` of a node that mean its own instance, outside nested `this`   |
| `isWrittenFromNestedFunction` | Whether a function other than the declaring one assigns a variable                   |
| `variableInScope`             | The variable a name refers to from a scope                                           |
| `isGlobalUndefined`           | Whether a scope sees the global `undefined`                                          |
| `isGlobalReference`           | Whether an identifier reads a global, with no declaration of the file binding it     |
| `constantInitializer`         | The initializer of the `const` a name refers to, declared before it in the file      |
| `declaredClass`               | The class of the file that alone binds a name where it is written, or `null`         |
| `declaredFunction`            | The function of the file a name refers to: a declaration or one a `const` holds      |
| `isParameterOf`               | Whether an identifier refers to a parameter of a function, with nothing shadowing it |
| `declaredAnnotation`          | The type annotation on the declaration of a variable, a parameter or a `this` field  |

### Walk

| Export                            | Role                                                                               |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| `isFunctionNode` / `FunctionNode` | Function declaration, expression, or arrow                                         |
| `isInlineFunction`                | A function written inline as an expression: a function expression or an arrow      |
| `functionBodyNodes`               | The statements of a function body, or an arrow's expression body                   |
| `returnedExpressions`             | What a function returns: an arrow's expression body, or each `return` of its body  |
| `functionKeywords`                | The keywords that open a function (`async`, `function`, `*`), for writing it again |
| `isNode`                          | A value that looks like an ESTree node                                             |
| `enclosingFunctions`              | The functions that contain a node, innermost first, through `parent`               |
| `callOfArgument`                  | The call that receives a node as an argument, through transparent wrappers         |
| `callbackCall`                    | The call that receives a function, when a given strategy picks it as the callback  |
| `callsInChain`                    | The calls of a method chain, outermost first                                       |
| `rootCallee`                      | The node a callee starts from, past member access, nested calls and wrappers       |
| `expressionArgument`              | A call argument as an expression, or `null` when it is missing or spread           |
| `initializerCalleeName`           | The dotted name of the function a field initializer calls directly, or `null`      |
| `calledName`                      | The name of the function or method a call is made by, or `null`                    |
| `lastFunctionArgument`            | The last function written inline as an argument of a call, or `null`               |
| `containsNodeType`                | Whether a subtree contains a node type                                             |
| `traverse`                        | Walk a tree; return `"skip"` to ignore children, or `"stop"` to end the walk       |
