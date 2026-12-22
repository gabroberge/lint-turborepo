---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-request-scoped-lifecycle-hooks`, which reports a lifecycle hook method (`onModuleInit`, `onApplicationBootstrap`, `onModuleDestroy`, `beforeApplicationShutdown`, `onApplicationShutdown`) on a class whose `@Injectable` or `@Controller` sets `scope: Scope.REQUEST`: Nest never calls it. It is an error in `recommended`.
