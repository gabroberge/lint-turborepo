import type { INestApplication } from "@nestjs/common";

export const enableLifecycle = (app: INestApplication): void => {
	app.enableShutdownHooks();
};
