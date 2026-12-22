import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { Clock } from "./clock.js";
import { GreeterService } from "./greeter.service.js";

@Module({ providers: [Clock, GreeterService] })
class AppModule {}

async function main(): Promise<void> {
	const application = await NestFactory.createApplicationContext(AppModule, { abortOnError: false, logger: false });

	console.log(application.get(GreeterService).greet());

	await application.close();
}

void main();
