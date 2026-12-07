# @gabroberge/oxlint-testing

Test helpers shared by the lint plugin packages. Private: it is not published, and plugins list it in `devDependencies`.

| Export       | Role                                                    |
| ------------ | ------------------------------------------------------- |
| `lines`      | Join source lines with `\n`, ending with a newline      |
| `eslintRule` | Hand an oxlint rule to ESLint's `Linter` in a rule test |
