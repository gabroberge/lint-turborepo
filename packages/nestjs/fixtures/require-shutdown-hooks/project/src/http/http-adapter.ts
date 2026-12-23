import { ExpressAdapter } from "@nestjs/platform-express";

export async function createHttpAdapter(): Promise<ExpressAdapter> {
	return Promise.resolve(new ExpressAdapter());
}
