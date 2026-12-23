import { Module } from "@nestjs/common";

import { UsersService } from "./providers";

@Module({
	providers: [UsersService],
	exports: [UsersService]
})
export class UsersModule {}
