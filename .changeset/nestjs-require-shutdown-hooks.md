---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `require-shutdown-hooks`, which reports an application created with `NestFactory.create()` or `NestFactory.createMicroservice()` that starts listening without a shutdown strategy for termination signals: Nest listens to no signal by default, so `SIGTERM` ends the process before `onModuleDestroy`, `beforeApplicationShutdown` and `onApplicationShutdown` run.

An application is covered by `enableShutdownHooks()`, or by a `process.on()` / `process.once()` signal handler that always closes it, in the bootstrap code or in a function the application is passed to, including a function imported from another file of the TypeScript project. A `close()` that no signal leads to covers nothing. Hooks enabled only under a condition get a message of their own. Nothing is reported when the application leaves what the rule can follow.

The rule warns by default, is not in `configs.recommended`, and suggests the `enableShutdownHooks()` call when the application is held by a variable and started in a statement of a block.
