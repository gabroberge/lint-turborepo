---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-forward-ref`, which reports every call of `forwardRef` bound to its import from `@nestjs/common`, for teams that keep their dependency graph free of cycles. It is a warning, outside `recommended`, without a fix.
