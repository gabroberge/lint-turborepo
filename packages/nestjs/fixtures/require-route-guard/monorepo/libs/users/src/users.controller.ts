import { Controller, Delete, Get, UseGuards } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";

@Controller("users")
export class UsersController {
	@Get()
	public findAll(): string[] {
		return [];
	}

	@Delete(":id")
	@UseGuards(AuthGuard)
	public remove(): string {
		return "removed";
	}
}
