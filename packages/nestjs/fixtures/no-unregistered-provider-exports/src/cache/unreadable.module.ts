import { Module } from "@nestjs/common";

import { cacheProviders, MemoryCache } from "./cache.providers";

@Module({
	providers: cacheProviders(),
	exports: [MemoryCache]
})
export class CalledProvidersModule {}

@Module({
	providers: [...cacheProviders()],
	exports: [MemoryCache]
})
export class SpreadProvidersModule {}
