import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

@Controller("open")
export class OpenController {
	@Get()
	public find(): string {
		return "open";
	}
}

@Module({ controllers: [OpenController] })
export class OpenModule {}

export async function startOpen(): Promise<void> {
	const app = await NestFactory.create(OpenModule);

	await app.listen(3002);
}
