import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";
import { AllExceptionsFilter } from "./common/filters/http-exception.filter";

function parseCorsOrigins(): string[] | boolean {
  const raw = process.env.CORS_ORIGINS;
  if (raw && raw.trim().length > 0) {
    return raw
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
  }
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return ["http://localhost:3000", "http://127.0.0.1:3000"];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security Headers via Helmet
  app.use(helmet());

  // Restricted CORS configured from .env CORS_ORIGINS
  app.enableCors({
    origin: parseCorsOrigins(),
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
  });

  // Global Validation Pipe with DTO Transformation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    })
  );

  // Global Interceptors and Exception Filters
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  const isProduction = process.env.NODE_ENV === "production";

  // OpenAPI Swagger Configuration (disabled in production)
  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle("Humoyun (Vorlun) Portfolio & AI Systems API")
      .setDescription(
        "Enterprise NestJS Modular API with Prisma ORM, live WebGL telemetry, and automated Swagger documentation."
      )
      .setVersion("1.0.0")
      .setContact("Humoyun (Vorlun)", "https://github.com/vorlun", "one.humoyun@gmail.com")
      .addBearerAuth()
      .addTag("Core & Health", "Runtime health checks and diagnostics")
      .addTag("Telemetry", "Live neural mesh and server performance telemetry")
      .addTag("Portfolio & Systems", "Architectural case studies, competencies, and milestones")
      .addTag("Communications", "Direct contact inquiry dispatch with bot protection")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("docs", app, document, {
      customSiteTitle: "API Documentation // Humoyun (Vorlun)",
      customCss: `
        .swagger-ui .topbar { display: none }
        body { background-color: #07090e; }
        .swagger-ui { filter: invert(88%) hue-rotate(180deg); }
        .swagger-ui img { filter: invert(100%) hue-rotate(180deg); }
      `,
    });
  }

  const PORT = Number(process.env.PORT) || 4000;
  await app.listen(PORT);

  console.log("┌─────────────────────────────────────────────────────────────┐");
  console.log("│  🚀 NestJS Enterprise Engine Online                         │");
  console.log(`│  Listening:   http://localhost:${PORT}                         │`);
  if (!isProduction) {
    console.log(`│  Swagger UI:  http://localhost:${PORT}/docs                    │`);
  }
  console.log("│  Framework:   NestJS v11 + Prisma ORM + OpenAPI 3.0         │");
  console.log("│  Author:      Humoyun <one.humoyun@gmail.com>               │");
  console.log("└─────────────────────────────────────────────────────────────┘");
}

bootstrap();
