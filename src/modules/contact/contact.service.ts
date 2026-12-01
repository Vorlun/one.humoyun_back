import { Injectable, BadRequestException, Inject } from "@nestjs/common";
import { CreateContactDto, ContactResponseDto } from "./dto/create-contact.dto";
import { PrismaService } from "../prisma/prisma.service";

export interface StoredContactMessage {
  id: string;
  subject: string;
  message: string;
  senderEmail?: string | null;
  senderContact?: string | null;
  status: string;
  createdAt: string;
}

@Injectable()
export class ContactService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService
  ) {}

  async dispatchMessage(dto: CreateContactDto): Promise<ContactResponseDto> {
    if (dto.honeyPot && dto.honeyPot.trim().length > 0) {
      throw new BadRequestException("Automated submission rejected");
    }

    if (!dto.message || dto.message.trim().length < 5) {
      throw new BadRequestException("Message must contain at least 5 characters");
    }

    const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const subject = dto.subject?.trim() || "Muhandislik / Loyiha bo'yicha murojaat";
    const senderEmail = dto.senderEmail?.trim() || null;
    const senderContact = dto.senderContact?.trim() || null;
    const sender = senderContact || senderEmail || "Anonymous";

    await this.prisma.contactMessage.create({
      data: {
        id: messageId,
        subject,
        message: dto.message.trim(),
        senderEmail,
        senderContact,
        status: "NEW",
      },
    });

    console.info(
      `[ContactService] [AUDIT] Persisted message [${messageId}] from ${sender} | Subject: "${subject}"`
    );

    return { messageId };
  }

  async getMessages(): Promise<StoredContactMessage[]> {
    const rows = await this.prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      subject: row.subject,
      message: row.message,
      senderEmail: row.senderEmail,
      senderContact: row.senderContact,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async deleteMessage(id: string): Promise<boolean> {
    const result = await this.prisma.contactMessage.deleteMany({
      where: { id },
    });
    return result.count > 0;
  }
}
