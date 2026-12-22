import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { ProfileService } from "./profile.service.js";
import { UsersService } from "./users.service.js";

@Module({ providers: [UsersService, ProfileService] })
class AppModule {}

async function main(): Promise<void> {
	const application = await NestFactory.createApplicationContext(AppModule, { abortOnError: false, logger: false });

	console.log(`${application.get(UsersService).partner()} and ${application.get(ProfileService).partner()}`);

	await application.close();
}

void main();
