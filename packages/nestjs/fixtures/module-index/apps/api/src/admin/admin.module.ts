import type { Provider } from "@nestjs/common";
import { Injectable, Module } from "@nestjs/common";

import { UsersService } from "./users.service";

@Injectable()
export class AdminAudit {}

const ADMIN_PROVIDERS: Provider[] = [UsersService];

@Module({
	providers: [...ADMIN_PROVIDERS, AdminAudit],
	exports: ADMIN_PROVIDERS
})
export class AdminModule {}
