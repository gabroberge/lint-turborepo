import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";

import { CACHE_PROVIDERS } from "./cache.providers";
import { CacheService } from "./cache.service";
import { CACHE, CACHE_OPTIONS } from "./tokens";

@Module({
	providers: CACHE_PROVIDERS,
	exports: [CacheService, CACHE]
})
export class SharedModule {
	static forRoot(ttl: number): DynamicModule {
		return {
			module: SharedModule,
			providers: [{ provide: CACHE_OPTIONS, useValue: { ttl } }],
			exports: [CACHE_OPTIONS]
		};
	}
}
