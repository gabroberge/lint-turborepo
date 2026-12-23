import { UseGuards } from "@nestjs/common";

import { DenyGuard } from "./deny.guard.js";

@UseGuards(DenyGuard)
export abstract class SecuredController {}
