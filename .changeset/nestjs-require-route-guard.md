---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/require-route-guard`, which reports an HTTP handler when neither it nor its controller has `@UseGuards()` with a guard or a decorator listed in `guardDecorators` or `publicDecorators`. It is a warning, outside `recommended`, without a fix, for applications that guard their routes one by one.
