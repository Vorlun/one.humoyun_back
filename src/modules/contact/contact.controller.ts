import { Controller, Post, Body, HttpCode, HttpStatus, Inject, UsePipes, ValidationPipe } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from "@nestjs/swagger";
import { ContactService } from "./contact.service";
import { CreateContactDto, ContactResponseDto } from "./dto/create-contact.dto";

@ApiTags("Communications")
@Controller("contact")
export class ContactController {
  constructor(
    @Inject(ContactService)
    private readonly contactService: ContactService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  @ApiOperation({
    summary: "Dispatch Inbound Inquiry",
    description: "Accepts message payload with bot trap verification and dispatches to queue.",
  })
  @ApiBody({ type: CreateContactDto })
  @ApiResponse({
    status: 200,
    description: "Message dispatched and queued successfully",
    type: ContactResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Validation failure or honeypot triggered",
  })
  async createMessage(@Body() dto: CreateContactDto): Promise<ContactResponseDto> {
    return this.contactService.dispatchMessage(dto);
  }
}
