import { AuditService } from "@acme/audit";
import { InvoiceService } from "@acme/billing";
import { Module } from "@nestjs/common";

@Module({ providers: [AuditService, InvoiceService] })
export class AppModule {}
