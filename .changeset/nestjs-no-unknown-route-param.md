---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-unknown-route-param`, which reports `@Param("name")` in a controller handler when no controller prefix and no path of the handler declares `name`, and a name written with its colon. It is an error in `recommended`. `ignoredParams` lists the parameters of prefixes set outside the controller.
