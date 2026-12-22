import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

export async function bootstrap(): Promise<void> {
	const application = await NestFactory.create(AppModule);

	await application.listen(3000);
}
