import type { INestApplication } from "@nestjs/common";

import { DenyGuard } from "./deny.guard.js";

export function setupGuards(app: INestApplication): void {
	app.useGlobalGuards(new DenyGuard());
}

export function setupWithoutGuards(app: INestApplication): void {
	app.useGlobalGuards();
}
