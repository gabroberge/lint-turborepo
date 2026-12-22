import { Inject, Injectable, Optional } from "@nestjs/common";

import { UsersService } from "./users.service";

export interface LocalReader {
	find(id: string): string;
}

export type LocalUsers = UsersService;

@Injectable()
export class ReportedFacade {
	@Inject()
	public readonly aliased!: LocalUsers;

	constructor(
		public readonly reader: LocalReader,
		@Optional() public readonly retries: number,
		@Inject() public readonly users: LocalUsers
	) {}
}
