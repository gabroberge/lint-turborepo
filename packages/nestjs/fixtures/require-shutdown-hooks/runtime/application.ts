import "reflect-metadata";

import type {
	BeforeApplicationShutdown,
	INestApplication,
	INestMicroservice,
	OnApplicationShutdown,
	OnModuleDestroy
} from "@nestjs/common";
import { Injectable, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { MicroserviceOptions } from "@nestjs/microservices";
import { Transport } from "@nestjs/microservices";

@Injectable()
class Lifecycle implements BeforeApplicationShutdown, OnApplicationShutdown, OnModuleDestroy {
	beforeApplicationShutdown(signal?: string): void {
		console.log(`beforeApplicationShutdown(${signal ?? ""})`);
	}

	onApplicationShutdown(signal?: string): void {
		console.log(`onApplicationShutdown(${signal ?? ""})`);
	}

	onModuleDestroy(): void {
		console.log("onModuleDestroy()");
	}
}

@Module({ providers: [Lifecycle] })
class AppModule {}

const TCP: MicroserviceOptions = { options: { host: "127.0.0.1", port: 0 }, transport: Transport.TCP };

async function httpApplication(): Promise<INestApplication> {
	const application = await NestFactory.create(AppModule, { logger: false });

	application.getHttpServer().on("close", () => {
		console.log("http server closed");
	});

	return application;
}

async function microservice(): Promise<INestMicroservice> {
	return NestFactory.createMicroservice<MicroserviceOptions>(AppModule, { ...TCP, logger: false });
}

/** Connects a microservice that prints when the application closes it. */
function connectMicroservice(application: INestApplication): INestMicroservice {
	const connected = application.connectMicroservice<MicroserviceOptions>(TCP);
	const close = connected.close.bind(connected);

	connected.close = async (): Promise<void> => {
		console.log("microservice closed");

		await close();
	};

	return connected;
}

const SCENARIOS: Record<string, () => Promise<void>> = {
	"http with a handler that closes": async () => {
		const application = await httpApplication();

		process.on("SIGTERM", () => {
			void application.close();
		});

		await application.listen(0, "127.0.0.1");
	},
	"http with hooks": async () => {
		const application = await httpApplication();

		application.enableShutdownHooks();

		await application.listen(0, "127.0.0.1");
	},
	"http with hooks for SIGTERM": async () => {
		const application = await httpApplication();

		application.enableShutdownHooks(["SIGTERM"]);

		await application.listen(0, "127.0.0.1");
	},
	"http without hooks": async () => {
		const application = await httpApplication();

		await application.listen(0, "127.0.0.1");
	},
	"hybrid with hooks on the host": async () => {
		const application = await httpApplication();

		connectMicroservice(application);
		application.enableShutdownHooks();

		await application.startAllMicroservices();
		await application.listen(0, "127.0.0.1");
	},
	"hybrid with hooks on the microservice": async () => {
		const application = await httpApplication();

		connectMicroservice(application).enableShutdownHooks();

		await application.startAllMicroservices();
		await application.listen(0, "127.0.0.1");
	},
	"microservice with hooks": async () => {
		const application = await microservice();

		application.enableShutdownHooks();

		await application.listen();
	},
	"microservice without hooks": async () => {
		const application = await microservice();

		await application.listen();
	}
};

async function main(): Promise<void> {
	const scenario = SCENARIOS[process.argv[2] ?? ""];
	if (scenario === undefined) {
		throw new Error(`unknown scenario: ${process.argv[2]}`);
	}

	await scenario();

	console.log("ready");
}

void main();
