import "reflect-metadata";

import { Controller, Get, Injectable, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

@Injectable()
class ReportsService {}

@Injectable()
class ReportsFacade {
	constructor(public readonly reports: ReportsService) {}
}

@Module({ providers: [ReportsFacade] })
class UnprovidedModule {}

@Controller("listed")
class ListedController {
	@Get()
	public find(): string {
		return "listed";
	}
}

@Controller("unlisted")
export class UnlistedController {
	@Get()
	public find(): string {
		return "unlisted";
	}
}

@Module({ controllers: [ListedController] })
class RoutesModule {}

async function startup(): Promise<void> {
	try {
		await NestFactory.createApplicationContext(UnprovidedModule, { abortOnError: false, logger: false });

		console.log("startup: started");
	} catch (error) {
		if (error instanceof Error) {
			console.log(`startup: ${error.message.split("\n")[0]}`);
		}
	}
}

async function routes(): Promise<void> {
	const application = await NestFactory.create(RoutesModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const route of ["listed", "unlisted"]) {
		const response = await fetch(`${url}/${route}`);
		await response.text();

		console.log(`${route}: ${response.status}`);
	}

	await application.close();
}

async function main(): Promise<void> {
	await startup();
	await routes();
}

void main();
