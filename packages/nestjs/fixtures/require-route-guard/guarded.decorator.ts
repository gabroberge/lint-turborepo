import { applyDecorators, UseGuards } from "@nestjs/common";

import { DenyGuard } from "./deny.guard.js";

export function Guarded(): ClassDecorator & MethodDecorator {
	return applyDecorators(UseGuards(DenyGuard));
}
