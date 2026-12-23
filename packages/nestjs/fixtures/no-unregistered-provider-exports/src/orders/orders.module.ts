import { Module } from "@nestjs/common";

import { Connection, DatabaseModule } from "../database/database.module";

@Module({
	imports: [DatabaseModule],
	exports: [DatabaseModule]
})
export class OrdersModule {}

@Module({
	exports: [DatabaseModule]
})
export class ReportsModule {}

@Module({
	imports: [DatabaseModule],
	exports: [Connection]
})
export class InvoicesModule {}
