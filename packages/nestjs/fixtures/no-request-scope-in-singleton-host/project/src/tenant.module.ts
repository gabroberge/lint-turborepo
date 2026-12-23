import { Module } from "@nestjs/common";

import { Clock, DurableTenant, RequestLogger, TenantContext, TenantRepository, UsersService } from "./providers";

@Module({
	providers: [Clock, DurableTenant, RequestLogger, TenantContext, TenantRepository, UsersService],
	exports: [Clock, DurableTenant, RequestLogger, TenantContext, TenantRepository, UsersService]
})
export class TenantModule {}
