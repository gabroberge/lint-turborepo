import "reflect-metadata";

import type { INestApplication, Type } from "@nestjs/common";
import { Module } from "@nestjs/common";
import { APP_GUARD, NestFactory } from "@nestjs/core";

import { FeatureModule, InheritedController } from "./controllers.js";
import { DenyGuard } from "./deny.guard.js";
import { OptionalSecurityModule, SecurityModule } from "./security.module.js";
import { setupGuards, setupWithoutGuards } from "./setup.js";

type Setup = (app: INestApplication) => void;

const OPTIONS = { forceCloseConnections: true, logger: false } as const;

@Module({ imports: [FeatureModule] })
class OpenRoot {}

@Module({ imports: [FeatureModule, SecurityModule] })
class NestedRoot {}

@Module({ imports: [FeatureModule], providers: [{ provide: APP_GUARD, useClass: DenyGuard }] })
class GuardedRoot {}

@Module({ imports: [FeatureModule, OptionalSecurityModule.forRoot()] })
class DynamicRoot {}

@Module({ imports: [FeatureModule, OptionalSecurityModule] })
class StaticRoot {}

@Module({ imports: [FeatureModule], providers: [{ provide: APP_GUARD, useValue: new DenyGuard() }] })
class ValueRoot {}

@Module({ imports: [FeatureModule], providers: [{ provide: APP_GUARD, useFactory: () => new DenyGuard() }] })
class FactoryRoot {}

@Module({ imports: [FeatureModule], providers: [DenyGuard, { provide: APP_GUARD, useExisting: DenyGuard }] })
class ExistingRoot {}

@Module({ controllers: [InheritedController] })
class InheritedRoot {}

async function started(root: Type<object>, setup?: Setup): Promise<INestApplication> {
	const application = await NestFactory.create(root, OPTIONS);

	setup?.(application);

	await application.listen(0, "127.0.0.1");

	return application;
}

async function status(application: INestApplication, route: string): Promise<number> {
	const response = await fetch(`${await application.getUrl()}/${route}`);
	await response.text();

	return response.status;
}

async function scenario(label: string, root: Type<object>, route: string, setup?: Setup): Promise<void> {
	const application = await started(root, setup);

	console.log(`${label}: ${await status(application, route)}`);

	await application.close();
}

async function sharedModule(): Promise<void> {
	const guarded = await started(GuardedRoot);
	const open = await started(OpenRoot);

	console.log(`shared module, application with APP_GUARD: ${await status(guarded, "feature")}`);
	console.log(`shared module, application without: ${await status(open, "feature")}`);

	await guarded.close();
	await open.close();
}

async function main(): Promise<void> {
	await scenario("no global guard", OpenRoot, "feature");
	await scenario("APP_GUARD two modules below the root", NestedRoot, "feature");
	await scenario("APP_GUARD with useValue", ValueRoot, "feature");
	await scenario("APP_GUARD with useFactory", FactoryRoot, "feature");
	await scenario("APP_GUARD with useExisting", ExistingRoot, "feature");
	await scenario("APP_GUARD in a dynamic module, static method called", DynamicRoot, "feature");
	await scenario("APP_GUARD in a dynamic module, imported by name", StaticRoot, "feature");
	await scenario("useGlobalGuards() in an imported setup function", OpenRoot, "feature", setupGuards);
	await scenario("useGlobalGuards() without a guard", OpenRoot, "feature", setupWithoutGuards);
	await scenario("guard on a base class of another file", InheritedRoot, "inherited");
	await sharedModule();
}

void main();
