import { Cache, CACHE_OPTIONS } from "@app/shared";
import { Inject, Injectable } from "@nestjs/common";

@Injectable()
export class UsersService {
	constructor(cache: Cache, @Inject(CACHE_OPTIONS) options: unknown, label: string) {}
}
