import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AuthModule } from "./auth/auth.module.js";
import { JwtAuthGuard } from "./common/guards/jwt-auth/jwt-auth.guard.js";
import { RolesGuard } from "./common/guards/roles/roles.guard.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { VenueSettingsModule } from "./venue-settings/venue-settings.module.js";
import { FieldsModule } from "./fields/fields.module.js";
import { PricingModule } from "./pricing/pricing.module.js";
import { CustomersModule } from "./customers/customers.module.js";
import { EmployeesModule } from "./employees/employees.module.js";
import { BookingsModule } from "./bookings/bookings.module.js";
import { TransactionsModule } from "./transactions/transactions.module.js";
import { ReportsModule } from "./reports/reports.module.js";
import { DashboardModule } from "./dashboard/dashboard.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    VenueSettingsModule,
    FieldsModule,
    PricingModule,
    CustomersModule,
    EmployeesModule,
    BookingsModule,
    TransactionsModule,
    ReportsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
