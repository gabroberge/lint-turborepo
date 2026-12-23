import type { INestApplication } from "@nestjs/common";

export function setupHttpApplication(app: INestApplication): void {
	process.once("SIGTERM", () => {
		void app.close();
	});
}
