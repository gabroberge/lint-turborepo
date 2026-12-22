import "reflect-metadata";

import { Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

import { Connection } from "./connection.js";

@Module({ providers: [Connection] })
class AppModule {}

async function leftOpen(): Promise<void> {
	const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

	console.log(`module left open: connection ${moduleRef.get(Connection).state}`);
}

async function moduleClosed(): Promise<void> {
	const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
	const connection = moduleRef.get(Connection);

	await moduleRef.close();

	console.log(`module closed: connection ${connection.state}`);
}

async function applicationClosed(): Promise<void> {
	const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
	const connection = moduleRef.get(Connection);

	const application = await moduleRef.createNestApplication();
	const initialized = await application.init();

	console.log(`init() gives the application: ${initialized === application}`);

	await application.close();

	console.log(`application closed: connection ${connection.state}`);
}

async function main(): Promise<void> {
	await leftOpen();
	await moduleClosed();
	await applicationClosed();
}

void main();
