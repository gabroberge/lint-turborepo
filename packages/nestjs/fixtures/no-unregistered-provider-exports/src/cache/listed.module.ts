import { Module } from "@nestjs/common";

import { CACHE_PROVIDERS, cacheProvider, MemoryCache } from "./cache.providers";

@Module({
	providers: [...CACHE_PROVIDERS],
	exports: [cacheProvider, MemoryCache]
})
export class ListedCacheModule {}
