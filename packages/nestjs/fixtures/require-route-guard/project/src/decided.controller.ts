import { Controller, Get, UseGuards } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";

@Controller("health")
@UseGuards(AuthGuard)
export class HealthController {
	@Get()
	public check(): string {
		return "ok";
	}
}
