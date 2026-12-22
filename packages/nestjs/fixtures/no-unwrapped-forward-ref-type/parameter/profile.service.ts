import { forwardRef, Inject, Injectable } from "@nestjs/common";

import { UsersService } from "./users.service.js";

@Injectable()
export class ProfileService {
	public readonly name = "profiles";

	constructor(@Inject(forwardRef(() => UsersService)) private readonly users: UsersService) {}

	public partner(): string {
		return this.users.name;
	}
}
