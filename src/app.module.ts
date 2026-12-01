import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller";
import { PrismaModule } from "./modules/prisma/prisma.module";
import { PortfolioModule } from "./modules/portfolio/portfolio.module";
import { TelemetryModule } from "./modules/telemetry/telemetry.module";
import { ContactModule } from "./modules/contact/contact.module";
import { AdminModule } from "./modules/admin/admin.module";

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    PrismaModule,
    PortfolioModule,
    TelemetryModule,
    ContactModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
