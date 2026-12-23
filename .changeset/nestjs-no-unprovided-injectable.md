---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/no-unprovided-injectable`, which reports a class under `@Injectable()`, `@Resolver()` or `@WebSocketGateway()` that no module of its application provides, and a `@Controller()` class that no module lists. It is an error, outside `recommended`, without option or fix. It reads the modules of the `tsconfig.json` project that holds the file, and reports only in a project that starts an application with `NestFactory`.
