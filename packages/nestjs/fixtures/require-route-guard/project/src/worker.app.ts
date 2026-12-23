import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

@Controller("jobs")
export class JobsController {
	@Get()
	public list(): string[] {
		return [];
	}
}

@Module({ controllers: [JobsController] })
export class WorkerModule {}

export async function startWorker(): Promise<void> {
	const worker = await NestFactory.createMicroservice(WorkerModule, {});

	await worker.listen();
}
