import { Controller, Get, UseGuards } from "@nestjs/common";

import { DenyGuard } from "./deny.guard.js";
import { Guarded } from "./guarded.decorator.js";

@Controller("per-handler")
export class PerHandlerController {
	@Get("guarded")
	@UseGuards(DenyGuard)
	public guarded(): void {}

	@Get("sibling")
	public sibling(): void {}

	@Get("empty")
	@UseGuards()
	public empty(): void {}

	@Get("composite")
	@Guarded()
	public composite(): void {}
}

@Controller("class-level")
@UseGuards(DenyGuard)
export class ClassLevelController {
	@Get()
	public find(): void {}
}

@UseGuards(DenyGuard)
class GuardedBase {}

@Controller("inherited")
export class InheritedController extends GuardedBase {
	@Get()
	public find(): void {}
}
