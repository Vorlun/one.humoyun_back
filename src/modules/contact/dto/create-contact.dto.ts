import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from "class-validator";

const trimEmptyToUndefined = ({ value }: { value: unknown }) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

export class CreateContactDto {
  @ApiPropertyOptional({
    type: String,
    description: "Subject title of the engineering inquiry",
    example: "Senior AI Platform Lead Role",
    minLength: 3,
    maxLength: 150,
  })
  @Transform(trimEmptyToUndefined)
  @IsOptional()
  @IsString()
  @Length(3, 150, { message: "Subject must be between 3 and 150 characters" })
  subject?: string;

  @ApiProperty({
    type: String,
    description: "Inbound message content",
    example: "Hello Humoyun, we reviewed your HujjatPlus case study and would like to discuss an architectural role.",
    minLength: 5,
    maxLength: 5000,
  })
  @IsNotEmpty({ message: "Message body is required" })
  @IsString()
  @Length(5, 5000, { message: "Message must contain between 5 and 5000 characters" })
  message: string;

  @ApiPropertyOptional({
    type: String,
    description: "Sender contact email address",
    example: "talent@enterprise-tech.com",
  })
  @Transform(trimEmptyToUndefined)
  @IsOptional()
  @IsEmail({}, { message: "Please provide a valid email address" })
  senderEmail?: string;

  @ApiPropertyOptional({
    type: String,
    description: "Sender contact details (Phone number or Telegram username)",
    example: "+998 90 123 45 67 or @username",
  })
  @Transform(trimEmptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  senderContact?: string;

  @ApiPropertyOptional({
    type: String,
    description: "Spam trap field. Must be left empty by legitimate human clients.",
    example: "",
  })
  @IsOptional()
  @IsString()
  @MaxLength(0, { message: "Automated submission rejected" })
  honeyPot?: string;
}

export class ContactResponseDto {
  @ApiProperty({ type: String, example: "msg_1728817200_k9x2a" })
  messageId: string;
}
