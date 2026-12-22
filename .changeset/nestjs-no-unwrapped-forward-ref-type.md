---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-unwrapped-forward-ref-type`, which reports a constructor parameter or a property decorated `@Inject(forwardRef(() => X))` and typed as the imported class `X` itself. The type is emitted as decorator metadata, so two files that import each other fail to load in an ES module build, and in any build compiled with SWC. It is an error, outside `recommended`, without a fix.
