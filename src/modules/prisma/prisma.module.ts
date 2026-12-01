import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { BootstrapSeedService } from "./prisma.seed";

@Global()
@Module({
  providers: [PrismaService, BootstrapSeedService],
  exports: [PrismaService],
})
export class PrismaModule {}
