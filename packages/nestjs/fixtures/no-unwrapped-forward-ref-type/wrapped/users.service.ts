import { forwardRef, Inject, Injectable } from "@nestjs/common";

import { ProfileService } from "./profile.service.js";

type WrapperType<T> = T;

@Injectable()
export class UsersService {
	public readonly name = "users";

	constructor(@Inject(forwardRef(() => ProfileService)) private readonly profiles: WrapperType<ProfileService>) {}

	public partner(): string {
		return this.profiles.name;
	}
}
