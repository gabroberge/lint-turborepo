# @gabroberge/oxlint-plugin-sheriff

[Sheriff](https://github.com/softarc-consulting/sheriff)'s module boundary rules for ESLint and Oxlint. The plugin registers as `sheriff` and reads the same `sheriff.config.ts`.

It reports the same messages as `@softarc/eslint-plugin-sheriff`, but analyzes the project once per lint run instead of once per file: the config, tsconfig chain and module discovery are cached, and the rules share one analysis per file.

## Install

```bash
npm install -D @gabroberge/oxlint-plugin-sheriff
```

`typescript` is a peer dependency.

## Usage

### ESLint flat config

```js
import sheriff from "@gabroberge/oxlint-plugin-sheriff";

export default [{ files: ["**/*.ts"], ignores: ["sheriff.config.ts"], ...sheriff.configs.recommended }];
```

### Oxlint

```json
{
	"jsPlugins": ["@gabroberge/oxlint-plugin-sheriff"],
	"rules": {
		"sheriff/dependency-rule": "error",
		"sheriff/encapsulation": "error"
	}
}
```

## Configs

| Config                | What it enables                             |
| --------------------- | ------------------------------------------- |
| `configs.recommended` | `dependency-rule` and `encapsulation`       |
| `configs.all`         | Every rule, at each rule's default severity |

## Rules

| Rule                      | Recommended | Default | What it reports                                                                 |
| ------------------------- | ----------- | ------- | ------------------------------------------------------------------------------- |
| `sheriff/dependency-rule` | yes         | error   | An import of a module whose tags `depRules` does not allow                      |
| `sheriff/encapsulation`   | yes         | error   | An import that bypasses a module's barrel file, or reaches an encapsulated file |
| `sheriff/deep-import`     |             | error   | The same as `encapsulation`, with Sheriff's legacy message. Deprecated          |

`sheriff.config.ts` follows [Sheriff's documentation](https://sheriff.softarc.io). The helpers `anyTag`, `sameTag` and `noDependencies` and the `SheriffConfig` type keep coming from `@softarc/sheriff-core`; this package also exports the config types.

## Differences from Sheriff

- The config, tsconfig files and module directories are read once per process. An editor integration that keeps the linter running must be restarted to see a changed `sheriff.config.ts`, `tsconfig.json`, or a new or removed module.
- The config is read from the `config` export of `sheriff.config.ts`.
- An import whose source is not a string literal, such as ``import(`./${name}`)``, is skipped without running the analysis, so a configuration error is reported on the next checked import instead.

## License

MIT. Based on Sheriff, © Softarc Consulting GmbH, MIT.
