import type { INestApplication } from "@nestjs/common";

export const started: INestApplication[] = [];

export function setupHttpApplication(app: INestApplication): void {
	started.push(app);
}
