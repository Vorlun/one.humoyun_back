import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class PortfolioQueryDto {
  @ApiPropertyOptional({
    description: "Filter projects by engineering category",
    enum: ["All", "AI & Automation", "Enterprise Systems", "Speech & Voice AI"],
    example: "AI & Automation",
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    description: "Search keyword across projects, competencies, and milestones",
    example: "NestJS",
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: "Fetch specific project by unique slug or ID",
    example: "hujjatplus",
  })
  @IsOptional()
  @IsString()
  id?: string;
}
