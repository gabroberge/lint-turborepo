import { All, Controller, Delete, Param, Post, Put } from "@nestjs/common";

import { type Done, UsersService } from "./users.service";

@Controller("users")
export class ReportedController {
	private readonly users: UsersService;

	constructor(users: UsersService) {
		this.users = users;
	}

	@Delete(":id")
	public async remove(@Param("id") id: string): Promise<void> {
		await this.users.remove(id);
	}

	@Post(":id/activate")
	public activate(@Param("id") id: string): void {
		this.users.activate(id);
	}

	@Put(":id/archive")
	public archive(@Param("id") id: string): Done {
		return this.users.remove(id);
	}

	@All("ping")
	public ping(): undefined {
		return undefined;
	}
}
