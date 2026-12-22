import { forwardRef, Inject, Injectable } from "@nestjs/common";

import { UsersService } from "./users.service.js";

type WrapperType<T> = T;

@Injectable()
export class ProfileService {
	public readonly name = "profiles";

	@Inject(forwardRef(() => UsersService))
	private readonly users!: WrapperType<UsersService>;

	public partner(): string {
		return this.users.name;
	}
}
