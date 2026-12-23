import type { DynamicModule } from "@nestjs/common";
import { Module } from "@nestjs/common";

@Module({})
export class DatabaseModule {}

@Module({})
export class OrdersModule {}

@Module({})
export class ConfigModule {
	public static forRoot(): DynamicModule {
		return { module: ConfigModule };
	}
}

export const SHARED_MODULES: (typeof DatabaseModule)[] = [DatabaseModule];
