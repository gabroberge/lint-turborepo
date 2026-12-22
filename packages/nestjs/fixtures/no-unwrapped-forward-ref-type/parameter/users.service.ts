import { forwardRef, Inject, Injectable } from "@nestjs/common";

import { ProfileService } from "./profile.service.js";

@Injectable()
export class UsersService {
	public readonly name = "users";

	constructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: ProfileService) {}

	public partner(): string {
		return this.profiles.name;
	}
}
