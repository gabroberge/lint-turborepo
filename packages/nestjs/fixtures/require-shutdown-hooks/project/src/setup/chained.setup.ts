import type { INestApplication } from "@nestjs/common";

import { enableLifecycle } from "./lifecycle.setup.js";

export function setupHttpApplication(app: INestApplication): void {
	app.enableCors({ origin: true });

	enableLifecycle(app);
}
