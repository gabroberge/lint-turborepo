# @gabroberge/oxlint-testing

Test helpers shared by the lint plugin packages. Private: it is not published, and plugins list it in `devDependencies`.

| Export                     | Role                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `lines`                    | Join source lines with `\n`, ending with a newline                                          |
| `eslintRule`               | Hand an oxlint rule to ESLint's `Linter` in a rule test                                     |
| `identifier`               | A bare `Identifier` node, usable as a reference or a property name                          |
| `callExpression`           | A bare, non-optional `CallExpression` node with a callee and arguments                      |
| `memberExpression`         | A bare, non-optional `MemberExpression` node, computed or not                               |
| `arrayExpression`          | A bare `ArrayExpression` node; `null` elements are holes                                    |
| `objectExpression`         | A bare `ObjectExpression` node                                                              |
| `property`                 | A bare plain `key: value` `Property` node, with overrides for computed, method, or accessor |
| `spreadElement`            | A bare `SpreadElement` node                                                                 |
| `unaryExpression`          | A bare prefix `UnaryExpression` node                                                        |
| `tsAsExpression`           | A bare `TSAsExpression` node without its type annotation                                    |
| `taggedTemplateExpression` | A bare `TaggedTemplateExpression` node with an empty template                               |
| `templateLiteral`          | A bare `TemplateLiteral` node with one quasi and its expressions                            |
| `parenthesizedExpression`  | A bare `ParenthesizedExpression` node                                                       |
| `importDeclaration`        | A bare `ImportDeclaration` node with its specifiers                                         |
| `importSpecifier`          | A bare named `ImportSpecifier` node, a value or `type` import                               |
| `importDefaultSpecifier`   | A bare `ImportDefaultSpecifier` node                                                        |
| `importNamespaceSpecifier` | A bare `ImportNamespaceSpecifier` node                                                      |
| `stringLiteral`            | A bare string `Literal` node                                                                |
| `numericLiteral`           | A bare number `Literal` node                                                                |
| `bigIntLiteral`            | A bare bigint `Literal` node with its written digits                                        |
| `booleanLiteral`           | A bare boolean `Literal` node                                                               |
| `nullLiteral`              | A bare `null` `Literal` node                                                                |
| `regExpLiteral`            | A bare regular expression `Literal` node with its pattern and flags                         |
