import "reflect-metadata";

import type { Type } from "@nestjs/common";
import { Injectable, Module, Scope } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

const OPTIONS = { abortOnError: false, logger: false } as const;

let created = 0;

@Injectable()
class UsersService {
	constructor() {
		created += 1;
	}
}

@Injectable()
class UsersFacade {
	constructor(public readonly users: UsersService) {}
}

@Injectable()
class OrdersService {
	constructor(public readonly users: UsersService) {}
}

@Module({ providers: [UsersService, UsersFacade], exports: [UsersService] })
class UsersModule {}

@Module({ providers: [OrdersService, UsersService] })
class ProvidingOrdersModule {}

@Module({ imports: [UsersModule, ProvidingOrdersModule] })
class ProvidedTwice {}

@Module({ imports: [UsersModule], providers: [OrdersService] })
class ImportingOrdersModule {}

@Module({ imports: [UsersModule, ImportingOrdersModule] })
class ProvidedOnce {}

@Injectable({ scope: Scope.TRANSIENT })
class RequestLogger {}

@Injectable()
class FirstConsumer {
	constructor(public readonly logger: RequestLogger) {}
}

@Injectable()
class SecondConsumer {
	constructor(public readonly logger: RequestLogger) {}
}

@Module({ providers: [RequestLogger, FirstConsumer, SecondConsumer] })
class TransientInOneModule {}

async function consumers(label: string, root: Type<object>): Promise<void> {
	const before = created;
	const context = await NestFactory.createApplicationContext(root, OPTIONS);
	const facade = context.get(UsersFacade, { strict: false });
	const orders = context.get(OrdersService, { strict: false });

	console.log(`${label}, instances: ${created - before}`);
	console.log(`${label}, same instance: ${facade.users === orders.users}`);

	await context.close();
}

async function transientConsumers(): Promise<void> {
	const context = await NestFactory.createApplicationContext(TransientInOneModule, OPTIONS);
	const first = context.get(FirstConsumer);
	const second = context.get(SecondConsumer);

	console.log(`transient provider of one module, same instance: ${first.logger === second.logger}`);

	await context.close();
}

async function main(): Promise<void> {
	await consumers("provided by two modules", ProvidedTwice);
	await consumers("provided by one module that the other imports", ProvidedOnce);
	await transientConsumers();
}

void main();
