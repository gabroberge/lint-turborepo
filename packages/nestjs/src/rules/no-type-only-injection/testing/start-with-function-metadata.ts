import "reflect-metadata";

import type { INestApplicationContext } from "@nestjs/common";
import { Injectable, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

/**
 * Start a Nest application whose `AppModule` provides `UsersFacade`, a class
 * with the constructor metadata `tsc` emits for
 * `constructor(users: UsersService)` under `import type { UsersService }`:
 * `Function` in place of the class.
 */
export async function startWithFunctionMetadata(): Promise<INestApplicationContext> {
	class UsersFacade {
		constructor(public readonly users: unknown) {}
	}

	Injectable()(UsersFacade);
	Reflect.defineMetadata("design:paramtypes", [Function], UsersFacade);

	class AppModule {
		public probe(): string {
			return "probe";
		}
	}

	Module({ providers: [UsersFacade] })(AppModule);

	const application = await NestFactory.createApplicationContext(AppModule, { abortOnError: false, logger: false });

	return application;
}
