import { Injectable, Scope } from "@nestjs/common";

const CONFIGURED = { scope: Scope.TRANSIENT };

@Injectable()
export class UsersService {}

@Injectable()
export class OrdersService {}

@Injectable()
export class Clock {}

@Injectable()
export class AuditService {}

@Injectable()
export class MailService {}

@Injectable()
export class ReportsService {}

@Injectable({ scope: Scope.TRANSIENT })
export class RequestLogger {}

@Injectable(CONFIGURED)
export class ConfiguredLogger {}
