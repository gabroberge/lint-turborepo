import "reflect-metadata";

import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";

import { AppModule } from "./app.module.js";
import { ConfigService } from "./config/config.service.js";
import { createHttpAdapter } from "./http/http-adapter.js";
import { setupHttpApplication } from "./setup/app.setup.js";

async function bootstrap(): Promise<void> {
	const app = await NestFactory.create<NestExpressApplication>(AppModule, await createHttpAdapter(), {
		bufferLogs: true
	});
	const config = app.get(ConfigService);

	setupHttpApplication(app);

	await app.listen(config.port);
}

await bootstrap();
