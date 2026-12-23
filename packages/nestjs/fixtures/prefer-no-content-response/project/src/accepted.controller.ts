import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Redirect, Res } from "@nestjs/common";

import { type MaybeUser, type User, UsersService } from "./users.service";

export interface Reply {
	end(): void;
}

@Controller("users")
export class AcceptedController {
	private readonly users: UsersService;

	constructor(users: UsersService) {
		this.users = users;
	}

	@Delete(":id")
	@HttpCode(HttpStatus.NO_CONTENT)
	public async remove(@Param("id") id: string): Promise<void> {
		await this.users.remove(id);
	}

	@Post("imports")
	@HttpCode(HttpStatus.ACCEPTED)
	public start(): void {}

	@Get(":id")
	public find(@Param("id") id: string): Promise<User | undefined> {
		return this.users.find(id);
	}

	@Get(":id/profile")
	public async profile(@Param("id") id: string): Promise<MaybeUser> {
		return await this.users.find(id);
	}

	@Get("export")
	public export(@Res() reply: Reply): void {
		reply.end();
	}

	@Get("home")
	@Redirect("/users")
	public home(): void {}

	@Delete()
	public purge(): never {
		throw new Error("refused");
	}
}
