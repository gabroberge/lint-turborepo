import { NestFactory } from "@nestjs/core";

import { ApiModule } from "./api.module";

export async function bootstrap(): Promise<void> {
	const app = await NestFactory.create(ApiModule);

	await app.listen(3000);
}
