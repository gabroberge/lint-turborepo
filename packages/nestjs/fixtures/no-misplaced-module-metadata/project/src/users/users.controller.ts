import { Controller, Get, Injectable } from "@nestjs/common";

@Controller("users")
export class UsersController {
	@Get()
	public find(): string[] {
		return [];
	}
}

@Injectable()
@Controller("hybrid")
export class HybridController {
	@Get()
	public find(): string[] {
		return [];
	}
}
