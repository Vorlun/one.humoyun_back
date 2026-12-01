import { Module, forwardRef } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { ContactModule } from "../contact/contact.module";
import { PrismaModule } from "../prisma/prisma.module";

@Module({
  imports: [
    forwardRef(() => ContactModule),
    PrismaModule,
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          throw new Error("JWT_SECRET environment variable is required");
        }
        return {
          secret,
          signOptions: {
            expiresIn: "12h",
          },
        };
      },
    }),
  ],
  controllers: [AdminController],
  providers: [AdminService, JwtAuthGuard],
  exports: [AdminService, JwtAuthGuard, JwtModule],
})
export class AdminModule {}
