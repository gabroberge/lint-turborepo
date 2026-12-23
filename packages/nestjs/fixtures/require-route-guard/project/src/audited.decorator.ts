import { applyDecorators, UseGuards } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";

export function Audited(): ClassDecorator {
	return applyDecorators(UseGuards(AuthGuard));
}
