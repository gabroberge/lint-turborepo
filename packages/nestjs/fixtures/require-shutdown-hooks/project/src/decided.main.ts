import "reflect-metadata";

import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";

import { AppModule } from "./app.module.js";
import { setupHttpApplication } from "./setup/bare.setup.js";

function enableLifecycle(app: INestApplication): void {
	app.enableShutdownHooks();
}

async function bootstrap(): Promise<void> {
	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	enableLifecycle(app);
	setupHttpApplication(app);

	await app.listen(3000);
}

await bootstrap();
