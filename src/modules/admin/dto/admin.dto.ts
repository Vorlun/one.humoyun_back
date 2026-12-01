import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from "class-validator";

const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export class AdminLoginDto {
  @ApiProperty({ description: "Admin username", example: "admin_user" })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({ description: "Admin password", format: "password" })
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class CreateAdminProjectDto {
  @ApiProperty({ example: "Neural Mesh AI Gateway" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  title: string;

  @ApiProperty({ example: "AI Systems" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  category: string;

  @ApiProperty({ example: "Autonomous LLM Gateway & Semantic Caching" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  tagline: string;

  @ApiProperty({ example: "Lead Architect" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  role: string;

  @ApiProperty({ example: "Production AI gateway reducing latency by 45% using vector caching." })
  @IsNotEmpty()
  @IsString()
  @MaxLength(5000)
  description: string;

  @ApiPropertyOptional({ example: "https://github.com/vorlun/neural-mesh" })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @IsUrl({ require_protocol: true }, { message: "githubUrl to'liq URL bo'lishi kerak (https://...)" })
  githubUrl?: string;

  @ApiPropertyOptional({ example: "https://neural-mesh.dev" })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @IsUrl({ require_protocol: true }, { message: "liveUrl to'liq URL bo'lishi kerak (https://...)" })
  liveUrl?: string;

  @ApiPropertyOptional({ example: ["Next.js", "NestJS", "FastAPI", "pgvector"], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class CreateAdminCertificateDto {
  @ApiProperty({ example: "TATU Universitet Kubogi (AI bo'yicha 1-o'rin)" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: "Toshkent Axborot Texnologiyalari Universiteti (TUIT)" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  organization: string;

  @ApiProperty({ example: "2025" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  year: string;

  @ApiProperty({ example: "1-o'rin G'olibi (1st Place Winner)" })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  role: string;

  @ApiProperty({ example: "AI tizimlari va amaliy algoritmlar tanlovida g'oliblik." })
  @IsNotEmpty()
  @IsString()
  @MaxLength(3000)
  description: string;

  @ApiPropertyOptional({ example: ["Artificial Intelligence", "Python", "Algorithms"], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  technologies?: string[];
}
