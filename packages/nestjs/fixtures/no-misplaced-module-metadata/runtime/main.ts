import "reflect-metadata";

import type { Type } from "@nestjs/common";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import {
	ControllerModule,
	DatabaseModule,
	DatabaseService,
	HybridController,
	InjectableModule,
	UsersController,
	UsersService
} from "./classes.js";

const OPTIONS = { abortOnError: false, logger: false } as const;

@Module({ imports: [UsersService] })
class ProviderInImports {}

@Module({ imports: [UsersController] })
class ControllerInImports {}

@Module({ imports: [HybridController] })
class HybridInImports {}

@Module({ imports: [InjectableModule] })
class InjectableModuleInImports {}

@Module({ imports: [ControllerModule] })
class ControllerModuleInImports {}

@Module({ providers: [DatabaseModule] })
class ModuleInProviders {}

@Module({ providers: [UsersController] })
class ControllerInProviders {}

@Module({ providers: [HybridController] })
class HybridInProviders {}

@Module({ controllers: [HybridController] })
class HybridInControllers {}

@Module({ controllers: [UsersService] })
class ProviderInControllers {}

@Module({ controllers: [DatabaseModule] })
class ModuleInControllers {}

function firstLine(error: unknown): string {
	if (error instanceof Error) {
		return error.message.split("\n")[0] ?? "";
	}

	return String(error);
}

async function contextStartup(label: string, root: Type<object>): Promise<void> {
	try {
		const context = await NestFactory.createApplicationContext(root, OPTIONS);
		await context.close();

		console.log(`${label}: starts`);
	} catch (error) {
		console.log(`${label}: ${firstLine(error)}`);
	}
}

async function httpStartup(label: string, root: Type<object>): Promise<void> {
	try {
		const application = await NestFactory.create(root, OPTIONS);
		await application.init();
		await application.close();

		console.log(`${label}: starts`);
	} catch (error) {
		console.log(`${label}: ${firstLine(error)}`);
	}
}

async function moduleAsProvider(): Promise<void> {
	const context = await NestFactory.createApplicationContext(ModuleInProviders, OPTIONS);
	const instantiated = context.get(DatabaseModule, { strict: false }) instanceof DatabaseModule;

	console.log(`module in providers, the module is a provider instance: ${instantiated}`);

	try {
		context.get(DatabaseService, { strict: false });

		console.log("module in providers, the provider of the module: registered");
	} catch (error) {
		console.log(`module in providers, the provider of the module: ${firstLine(error)}`);
	}

	await context.close();
}

async function route(label: string, root: Type<object>, path: string): Promise<void> {
	const application = await NestFactory.create(root, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();
	const response = await fetch(`${url}/${path}`);
	await response.text();

	console.log(`${label}: ${response.status}`);

	await application.close();
}

async function main(): Promise<void> {
	await contextStartup("provider in imports", ProviderInImports);
	await contextStartup("controller in imports", ControllerInImports);
	await contextStartup("controller and provider in imports", HybridInImports);
	await contextStartup("module and provider in imports", InjectableModuleInImports);
	await contextStartup("module and controller in imports", ControllerModuleInImports);

	await contextStartup("module in providers", ModuleInProviders);
	await moduleAsProvider();

	await route("controller in providers", ControllerInProviders, "users");
	await route("controller and provider in providers", HybridInProviders, "hybrid");
	await route("controller and provider in controllers", HybridInControllers, "hybrid");

	await contextStartup("provider in controllers, in an application context", ProviderInControllers);
	await httpStartup("provider in controllers, in an HTTP application", ProviderInControllers);
	await httpStartup("module in controllers, in an HTTP application", ModuleInControllers);
}

void main();
