import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { AuthGuard } from "../../../libs/users/src/auth.guard";
import { UsersModule } from "../../../libs/users/src/users.module";
import { BillingController } from "./billing.controller";

@Module({
	controllers: [BillingController],
	imports: [UsersModule],
	providers: [{ provide: APP_GUARD, useClass: AuthGuard }]
})
export class ApiModule {}
