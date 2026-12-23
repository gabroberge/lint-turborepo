import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { DenyGuard } from "./deny.guard.js";

@Module({ providers: [{ provide: APP_GUARD, useClass: DenyGuard }] })
export class AuthModule {}

@Module({ imports: [AuthModule] })
export class SecurityModule {}

@Module({})
export class OptionalSecurityModule {
	public static forRoot(): DynamicModule {
		return { module: OptionalSecurityModule, providers: [{ provide: APP_GUARD, useClass: DenyGuard }] };
	}
}
