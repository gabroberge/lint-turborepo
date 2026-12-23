import { VersioningType } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";

import { requestTimer } from "./request-timer.js";

export function setupHttpApplication(app: NestExpressApplication): void {
	app.useLogger(["error", "warn"]);
	app.use(requestTimer);
	app.enableCors({ origin: true });
	app.enableVersioning({ type: VersioningType.URI });

	if (process.env["API_DOCS"] === "enabled") {
		app.enableShutdownHooks();
		setupDocumentation(app);
	}
}

function setupDocumentation(app: NestExpressApplication): void {
	app.useStaticAssets("docs", { prefix: "/docs" });
}
