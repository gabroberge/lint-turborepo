import { NestFactory } from "@nestjs/core";

import { AdminModule } from "./admin.module";

export async function bootstrap(): Promise<void> {
	const app = await NestFactory.create(AdminModule);

	await app.listen(3001);
}
