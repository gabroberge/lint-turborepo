---
"@gabroberge/eslint-plugin-angular": minor
---

`no-template-method-calls` now lints `.html` template files and reports each method call where the HTML writes it, with the same typing as before. A `templateUrl` file next to its component is no longer checked from the component: lint `**/*.html` with a template parser and the new `configs.templates`. A template file in another directory is still reported on `templateUrl`. `@typescript-eslint/parser` is a new optional peer dependency, used to type the components of a template file.
