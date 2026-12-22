import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { ClassLevelController } from "./class-level.controller.js";
import { InheritedController } from "./inherited.controller.js";
import { UploadsController } from "./uploads.controller.js";

const UPLOADED_BYTES = 64 * 1024;

const ROUTES = [
	"unprotected",
	"empty-pipe",
	"reception-limit",
	"size-validator",
	"size-builder",
	"type-builder",
	"files-count",
	"files-limit",
	"class-level",
	"inherited"
];

@Module({ controllers: [UploadsController, ClassLevelController, InheritedController] })
class AppModule {}

async function upload(url: string, route: string): Promise<void> {
	const body = new FormData();
	body.append("file", new Blob([new Uint8Array(UPLOADED_BYTES)], { type: "text/plain" }), "notes.txt");

	const response = await fetch(`${url}/${route}`, { body, method: "POST" });
	await response.text();

	console.log(`${route}: ${response.status}`);
}

async function main(): Promise<void> {
	const application = await NestFactory.create(AppModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const route of ROUTES) {
		await upload(url, route);
	}

	await application.close();
}

void main();
