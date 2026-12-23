import { Module } from "@nestjs/common";

import { UsersService as DirectUsersService } from "./users.service";

import { UsersRepository, UsersService } from "./index";

@Module({
	providers: [UsersService],
	exports: [DirectUsersService, UsersRepository]
})
export class BarrelModule {}
