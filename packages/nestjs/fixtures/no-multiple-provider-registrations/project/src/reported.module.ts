import { Logger, Module } from "@nestjs/common";

import { AuditService, Clock, OrdersService, UsersService } from "./providers";

@Module({
	providers: [OrdersService, UsersService, Clock, AuditService, Logger],
	exports: [AuditService]
})
export class OrdersModule {}
