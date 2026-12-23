import { NestFactory } from "@nestjs/core";

import { GuardedModule } from "./guarded.module";

export async function bootstrap(): Promise<void> {
	const app = await NestFactory.create(GuardedModule);

	await app.listen(3001);
}
