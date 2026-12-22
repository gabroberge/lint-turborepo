import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { StatusesController } from "./controllers.js";

const REQUESTS = [
	["GET", "found"],
	["DELETE", "removed"],
	["POST", "created"],
	["POST", "undefined"],
	["GET", "any"],
	["POST", "any"],
	["GET", "both"],
	["POST", "both"],
	["POST", "declared"],
	["GET", "null"],
	["GET", "value"]
] as const;

@Module({ controllers: [StatusesController] })
class AppModule {}

async function request(url: string, method: string, route: string): Promise<void> {
	const response = await fetch(`${url}/${route}`, { method });
	const body = await response.text();

	console.log(`${method} ${route}: ${response.status}, empty body: ${body === ""}`);
}

async function main(): Promise<void> {
	const application = await NestFactory.create(AppModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const [method, route] of REQUESTS) {
		await request(url, method, route);
	}

	await application.close();
}

void main();
