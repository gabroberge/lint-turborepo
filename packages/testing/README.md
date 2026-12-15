# @gabroberge/oxlint-testing

Test helpers shared by the lint plugin packages. Private: it is not published, and plugins list it in `devDependencies`.

| Export                      | Role                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `lines`                     | Join source lines with `\n`, ending with a newline                                          |
| `classSource`               | An exported class's source, with each member row indented by a tab                          |
| `eslintRule`                | Hand an oxlint rule to ESLint's `Linter` in a rule test                                     |
| `applySuggestion`           | The code once the first suggestion of an ESLint message is applied                          |
| `withTemporaryDirectory`    | Run a callback with a new directory holding the given files, removed afterwards             |
| `writeFileLater`            | Write a file with a later modification time, as a save a moment later would                 |
| `ensurePackageBuild`        | Build a package when its `dist` is missing, for a Vitest global setup                       |
| `oxlintConfig`              | The content of an Oxlint config that loads one JS plugin and turns on the given rules alone |
| `typedSource`               | A TypeScript program over in-memory code, with its top-level declarations and their types   |
| `suiteScoped`               | A costly value created on first use and kept until `releaseSuiteScoped` runs                |
| `releaseSuiteScoped`        | Drop the values `suiteScoped` holds, for a Vitest setup file's `afterAll`                   |
| `visitCode`                 | What a visitor collects while ESLint walks code once, for a helper that needs a real source |
| `instanceOf`                | A value typed as an instance of a class, or a thrown error that fails the test's setup      |
| `recordingContext`          | A rule context that records its reports, for testing a reporting helper without linting     |
| `createFileTree`            | Write files into a new temporary directory, for rules that read the file system             |
| `pluginConfig`              | An ESLint config that parses TypeScript and turns on rules of a plugin, by unprefixed name  |
| `lintFile`                  | The ESLint messages for a file read from disk, wherever it is, under its absolute path      |
| `oxlintBin`                 | The `oxlint` executable of a package, or of its workspace root                              |
| `nextTurn`                  | Wait for the current event-loop turn to end, for code that caches until then                |
| `lineMessages`              | Lint messages reduced to their line and text, for comparing what rules report               |
| `runOxlint`                 | Run Oxlint with a package's built plugin and only the given rules on                        |
| `importExpression`          | A bare dynamic `ImportExpression` node                                                      |
| `exportAllDeclaration`      | A bare `ExportAllDeclaration` node, `export * from source`                                  |
| `exportNamedDeclaration`    | A bare `ExportNamedDeclaration` node without specifiers, with or without a source           |
| `identifier`                | A bare `Identifier` node, usable as a reference or a property name                          |
| `privateIdentifier`         | A bare `PrivateIdentifier` node, `#name`                                                    |
| `callExpression`            | A bare, non-optional `CallExpression` node with a callee and arguments                      |
| `memberExpression`          | A bare `MemberExpression` node, with overrides for computed or optional                     |
| `arrowFunctionExpression`   | A bare `ArrowFunctionExpression` node, an empty block body by default, with overrides       |
| `functionExpression`        | A bare anonymous `FunctionExpression` node, an empty block body by default                  |
| `blockStatement`            | A bare `BlockStatement` node                                                                |
| `expressionStatement`       | A bare `ExpressionStatement` node                                                           |
| `emptyStatement`            | A bare `EmptyStatement` node                                                                |
| `awaitExpression`           | A bare `AwaitExpression` node                                                               |
| `chainExpression`           | A bare `ChainExpression` node around an optional call or member                             |
| `staticBlock`               | A bare class `StaticBlock` node                                                             |
| `classExpression`           | A bare anonymous `ClassExpression` node with its members, without a superclass              |
| `propertyDefinition`        | A bare class field `PropertyDefinition` node, with overrides                                |
| `methodDefinition`          | A bare class `MethodDefinition` node without its function, with overrides                   |
| `decorator`                 | A bare `Decorator` node                                                                     |
| `arrayExpression`           | A bare `ArrayExpression` node; `null` elements are holes                                    |
| `objectExpression`          | A bare `ObjectExpression` node                                                              |
| `property`                  | A bare plain `key: value` `Property` node, with overrides for computed, method, or accessor |
| `spreadElement`             | A bare `SpreadElement` node                                                                 |
| `objectPattern`             | A bare `ObjectPattern` node, `{ … }` on the binding side                                    |
| `bindingProperty`           | A bare `Property` node of an object pattern, binding a key to a pattern                     |
| `arrayPattern`              | A bare `ArrayPattern` node; `null` elements are holes                                       |
| `assignmentPattern`         | A bare `AssignmentPattern` node, a binding with a default                                   |
| `restElement`               | A bare binding `RestElement` node                                                           |
| `thisExpression`            | A bare `ThisExpression` node                                                                |
| `superNode`                 | A bare `Super` node                                                                         |
| `unaryExpression`           | A bare prefix `UnaryExpression` node                                                        |
| `tsAsExpression`            | A bare `TSAsExpression` node without its type annotation                                    |
| `tsInstantiationExpression` | A bare `TSInstantiationExpression` node without type arguments                              |
| `tsTypeAnnotation`          | A bare `TSTypeAnnotation` node                                                              |
| `tsTypeReference`           | A bare `TSTypeReference` node naming a type, without type arguments                         |
| `tsParenthesizedType`       | A bare `TSParenthesizedType` node                                                           |
| `taggedTemplateExpression`  | A bare `TaggedTemplateExpression` node with an empty template                               |
| `templateLiteral`           | A bare `TemplateLiteral` node with one quasi and its expressions                            |
| `parenthesizedExpression`   | A bare `ParenthesizedExpression` node                                                       |
| `importDeclaration`         | A bare `ImportDeclaration` node with its specifiers, with overrides for source or kind      |
| `importSpecifier`           | A bare named `ImportSpecifier` node, with overrides for a `type` import or a local name     |
| `importDefaultSpecifier`    | A bare `ImportDefaultSpecifier` node                                                        |
| `importNamespaceSpecifier`  | A bare `ImportNamespaceSpecifier` node, with overrides for its local binding                |
| `stringLiteral`             | A bare string `Literal` node                                                                |
| `numericLiteral`            | A bare number `Literal` node                                                                |
| `bigIntLiteral`             | A bare bigint `Literal` node with its written digits                                        |
| `booleanLiteral`            | A bare boolean `Literal` node                                                               |
| `nullLiteral`               | A bare `null` `Literal` node                                                                |
| `regExpLiteral`             | A bare regular expression `Literal` node with its pattern and flags                         |
| `withParents`               | Set `parent` on every node below a built root, as the linters do; a bare root gets `null`   |
| `withRange`                 | A built node with a source range, for code that reads where the node sits in its source     |
