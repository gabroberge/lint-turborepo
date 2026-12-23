import { Module } from "@nestjs/common";

import { UsersService as DirectoryUsersService } from "../users/users.service";
import { UsersService } from "./users.service";

@Module({
	providers: [UsersService],
	exports: [DirectoryUsersService]
})
export class AccountsModule {}
