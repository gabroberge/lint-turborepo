import { Controller, Get, Injectable, Module } from "@nestjs/common";

@Injectable()
export class UsersService {}

@Controller("users")
export class UsersController {
	@Get()
	public find(): string {
		return "users";
	}
}

@Injectable()
@Controller("hybrid")
export class HybridController {
	@Get()
	public find(): string {
		return "hybrid";
	}
}

@Injectable()
export class DatabaseService {}

@Module({ providers: [DatabaseService], exports: [DatabaseService] })
export class DatabaseModule {}

@Injectable()
@Module({})
export class InjectableModule {}

@Controller("module")
@Module({})
export class ControllerModule {}
