import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";

import { Clock } from "./providers";

@Module({})
export class StorageModule {
	public static forRoot(): DynamicModule {
		return { module: StorageModule, providers: [Clock] };
	}
}
