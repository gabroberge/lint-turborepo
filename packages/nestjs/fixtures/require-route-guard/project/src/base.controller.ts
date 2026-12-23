import { UseGuards } from "@nestjs/common";

import { Audited } from "./audited.decorator";
import { AuthGuard } from "./auth.guard";

@UseGuards(AuthGuard)
export abstract class SecuredController {}

export abstract class DeepController extends SecuredController {}

export abstract class PlainController {}

@Audited()
export abstract class AuditedController {}
