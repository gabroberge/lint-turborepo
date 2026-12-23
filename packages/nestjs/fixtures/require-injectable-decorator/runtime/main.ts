import "reflect-metadata";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { Clock, Dep, received } from "./dep.js";
import { EnhancedController } from "./enhanced.controller.js";
import {
	DifferentConstructorProvider,
	InheritingProvider,
	OneInjectProvider,
	OwnConstructorProvider,
	PlainController,
	PlainProvider
} from "./providers.js";

const OPTIONS = { abortOnError: false, logger: false } as const;

const ROUTES = ["guard", "pipe?value=text", "interceptor", "filter"];

@Module({
	providers: [
		Dep,
		Clock,
		PlainProvider,
		InheritingProvider,
		OwnConstructorProvider,
		DifferentConstructorProvider,
		OneInjectProvider
	]
})
class ProvidersModule {}

@Module({ controllers: [PlainController], providers: [Dep] })
class PlainControllerModule {}

@Module({ controllers: [EnhancedController], providers: [Dep] })
class EnhancersModule {}

async function providers(): Promise<void> {
	const context = await NestFactory.createApplicationContext(ProvidersModule, OPTIONS);
	const oneInject = context.get(OneInjectProvider);
	const different = context.get(DifferentConstructorProvider);

	console.log(`PlainProvider: ${received(context.get(PlainProvider).dep)}`);
	console.log(`InheritingProvider: ${received(context.get(InheritingProvider).dep)}`);
	console.log(`OwnConstructorProvider: ${received(context.get(OwnConstructorProvider).dep)}`);
	console.log(`DifferentConstructorProvider: ${received(different.first)}, ${received(different.dep)}`);
	console.log(`OneInjectProvider: ${received(oneInject.dep)}, ${received(oneInject.clock)}`);

	await context.close();
}

async function plainController(): Promise<void> {
	const context = await NestFactory.createApplicationContext(PlainControllerModule, OPTIONS);

	console.log(`PlainController in an application context: ${received(context.get(PlainController).dep)}`);

	await context.close();

	try {
		const application = await NestFactory.create(PlainControllerModule, OPTIONS);
		await application.init();
		await application.close();

		console.log("PlainController in an HTTP application: starts");
	} catch (error) {
		console.log(`PlainController in an HTTP application: ${(error as Error).message}`);
	}
}

async function enhancers(): Promise<void> {
	const application = await NestFactory.create(EnhancersModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const route of ROUTES) {
		const response = await fetch(`${url}/${route}`);
		await response.text();

		console.log(`${route}: ${response.status}`);
	}

	await application.close();
}

async function main(): Promise<void> {
	await providers();
	await plainController();
	await enhancers();
}

void main();
