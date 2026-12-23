import { Controller, Get } from "@nestjs/common";

@Controller("guarded-users")
export class UsersController {
	@Get()
	public findAll(): string[] {
		return [];
	}
}
