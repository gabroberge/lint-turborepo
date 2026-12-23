import { VersioningType } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";

import { requestTimer } from "./request-timer.js";

export function setupHttpApplication(app: NestExpressApplication): void {
	app.useLogger(["error", "warn"]);
	app.use(requestTimer);
	app.enableCors({ origin: true });
	app.enableVersioning({ type: VersioningType.URI });
	app.enableShutdownHooks();

	if (process.env["API_DOCS"] === "enabled") {
		setupDocumentation(app);
	}
}

function setupDocumentation(app: NestExpressApplication): void {
	app.useStaticAssets("docs", { prefix: "/docs" });
}
