# @gabroberge/eslint-plugin-typescript

TypeScript lint rules that are not covered by the stock TypeScript ESLint plugins. The plugin registers as `typescript`.

## Install

```bash
npm install -D @gabroberge/eslint-plugin-typescript
```

## Usage

### ESLint flat config

```js
import typescript from "@gabroberge/eslint-plugin-typescript";

export default [typescript.configs.recommended];
```

### Oxlint

```json
{
	"jsPlugins": ["@gabroberge/eslint-plugin-typescript"],
	"rules": {
		"typescript/no-anonymous-declaration-type": "error",
		"typescript/no-anonymous-parameter-type": "error",
		"typescript/no-anonymous-return-type": "error",
		"typescript/no-anonymous-type-argument": "error",
		"typescript/prefer-top-level-type-imports": "error",
		"typescript/require-array-species": "warn",
		"typescript/sort-exports": "error"
	}
}
```

## Configs

| Config                | What it enables                                           |
| --------------------- | --------------------------------------------------------- |
| `configs.recommended` | Rules marked recommended, at each rule's default severity |
| `configs.all`         | Every rule, at each rule's default severity               |

## Rules

| Rule                                       | Recommended | Fix | Default | What it reports                                                                                          |
| ------------------------------------------ | ----------- | --- | ------- | -------------------------------------------------------------------------------------------------------- |
| `typescript/no-anonymous-declaration-type` | yes         |     | error   | An object type written inline in a variable or class field type, such as `const user: { id: string }`    |
| `typescript/no-anonymous-parameter-type`   | yes         |     | error   | An object type written inline in a parameter type, such as `function save(user: { id: string })`         |
| `typescript/no-anonymous-return-type`      | yes         |     | error   | An object type written inline in a return type, such as `function load(): { id: string }`                |
| `typescript/no-anonymous-type-argument`    | yes         |     | error   | An object type written inline in a type argument, such as `useState<{ id: string }>()`                   |
| `typescript/prefer-top-level-type-imports` | yes         | yes | error   | An import with inline `type` specifiers, such as `import { type A } from "x"`                            |
| `typescript/require-array-species`         | yes         |     | warn    | An `Array` subclass that does not declare `Symbol.species`                                               |
| `typescript/sort-exports`                  | yes         | yes | error   | Consecutive `export … from` statements that are not sorted by module path, then by the names they export |

`no-anonymous-declaration-type` checks variables, destructured ones included, and class fields and accessors. Object types in the parameters or return type of a function type are left to `no-anonymous-parameter-type` and `no-anonymous-return-type`. Like them, it reports each outermost object type, index signatures included.

`no-anonymous-parameter-type` checks the parameters of functions, methods, overloads, call and construct signatures, and function types such as `type Save = (user: { id: string }) => void`. Destructured parameters, defaults, rest parameters and constructor parameter properties are included. Like `no-anonymous-return-type`, it is syntactic and reports each outermost object type.

`no-anonymous-return-type` checks functions, methods, overloads, call and construct signatures, and function types such as `type Load = () => { id: string }`. It also reports an object type nested in the return type, such as `Promise<{ id: string }>`, once per outermost object type. The rule is syntactic: only written return types are checked, not inferred ones.

`no-anonymous-type-argument` checks the type arguments of calls, `new` expressions and tagged templates. Object types in the parameters or return type of a function type are left to `no-anonymous-parameter-type` and `no-anonymous-return-type`. Like them, it reports each outermost object type, index signatures included.

These rules ignore the empty object type `{}`, which `@typescript-eslint/no-empty-object-type` reports.

`prefer-top-level-type-imports` is the `prefer-top-level` style of import-x's `consistent-type-specifier-style`, with no other style. When every named specifier is an inline type, the fix writes `import type { … }`. When the import also has values or a default, the fix keeps those and adds an `import type` on the next line, with the same import attributes. It does not merge that line with an existing `import type` from the same module. `export { type A } from "x"` is not checked.

`require-array-species` only recognizes a direct `Array` identifier, including `Array<T>`. Returning `Array` or `this` from `[Symbol.species]` are both acceptable.

`sort-exports` sorts a run of re-exports until another statement breaks the group. `export const` and `export function` stay where they are. Autofix keeps the comments on the lines directly above each statement.
