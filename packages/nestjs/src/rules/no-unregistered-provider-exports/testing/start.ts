import "reflect-metadata";

import type { DynamicModule, INestApplicationContext, Type } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

/** Start a Nest application from `root`, rejecting with the error Nest throws when it cannot. */
export async function start(root: DynamicModule | Type<object>): Promise<INestApplicationContext> {
	const application = await NestFactory.createApplicationContext(root, { abortOnError: false, logger: false });

	return application;
}
