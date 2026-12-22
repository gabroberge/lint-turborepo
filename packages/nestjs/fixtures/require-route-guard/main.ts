import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { ClassLevelController, InheritedController, PerHandlerController } from "./controllers.js";

const ROUTES = [
	"per-handler/guarded",
	"per-handler/sibling",
	"per-handler/empty",
	"per-handler/composite",
	"class-level",
	"inherited"
];

@Module({ controllers: [PerHandlerController, ClassLevelController, InheritedController] })
class AppModule {}

async function request(url: string, route: string): Promise<void> {
	const response = await fetch(`${url}/${route}`);
	await response.text();

	console.log(`${route}: ${response.status}`);
}

async function main(): Promise<void> {
	const application = await NestFactory.create(AppModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const route of ROUTES) {
		await request(url, route);
	}

	await application.close();
}

void main();
