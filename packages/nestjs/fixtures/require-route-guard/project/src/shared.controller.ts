import { Controller, Get, Module } from "@nestjs/common";

@Controller("status")
export class StatusController {
	@Get()
	public status(): string {
		return "up";
	}
}

@Module({ controllers: [StatusController] })
export class SharedModule {}
