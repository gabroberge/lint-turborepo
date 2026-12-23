import type { INestApplication } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";

export function setupGuards(app: INestApplication): void {
	app.useGlobalGuards(new AuthGuard());
}

export function setupOptionalGuards(app: INestApplication, enabled: boolean): void {
	if (enabled) {
		app.useGlobalGuards(new AuthGuard());
	}
}

export function setupWithoutGuards(app: INestApplication): void {
	app.enableShutdownHooks();
}
