import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { setupWithoutGuards } from "./setup";

export async function bootstrap(): Promise<void> {
	const app = await NestFactory.create(AppModule);

	setupWithoutGuards(app);

	await app.listen(3000);
}
