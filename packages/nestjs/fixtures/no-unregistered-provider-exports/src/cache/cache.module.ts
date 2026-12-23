import { Module } from "@nestjs/common";

import { CACHE, cacheProvider } from "./cache.providers";

@Module({
	providers: [cacheProvider],
	exports: [CACHE]
})
export class CacheModule {}
