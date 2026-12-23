import { Controller, Delete, Get, UseGuards } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";
import { PlainController, SecuredController } from "./base.controller";

@Controller("users")
export class UsersController {
	@Get()
	public findAll(): string[] {
		return [];
	}

	@Get(":id")
	@UseGuards(AuthGuard)
	public findOne(): string {
		return "user";
	}

	@Delete(":id")
	public remove(): string {
		return "removed";
	}
}

@Controller("profile")
export class ProfileController extends SecuredController {
	@Get()
	public find(): string {
		return "profile";
	}
}

@Controller("reports")
export class ReportsController extends PlainController {
	@Get()
	public list(): string[] {
		return [];
	}
}
