import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma';
import { RbacService } from '../rbac/rbac.service';
import { FEATURE, FeatureCode } from '../common/constants/feature.constants';
import { AskRegistry } from './ask.registry';
import { AskNormalizer } from './normalizer';
import { SlotParser } from './slot-parser';
import { AskFeedbackDto, AskQuestionDto } from './dto';
import { AskResult, AskResultAction } from './ask.types';
import { Prisma } from '@prisma/client';

@Injectable()
export class AskService {
  private readonly logger = new Logger(AskService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: AskRegistry,
    private readonly rbacService: RbacService,
  ) {}

  /**
   * Process a natural language question through the Ask AI pipeline.
   */
  async processQuestion(
    companyId: string,
    userId: string,
    dto: AskQuestionDto,
  ): Promise<{
    conversationId: string;
    messageId: string;
    answer: string;
    data?: unknown;
    actions?: AskResultAction[];
    suggestions?: string[];
  }> {
    const startTime = Date.now();
    const rawQuestion = dto.question.trim();

    // 1. Ensure conversation exists
    let conversationId = dto.conversationId;
    if (conversationId) {
      const existing = await this.prisma.askConversation.findFirst({
        where: { id: conversationId, companyId, userId },
      });
      if (!existing) conversationId = undefined;
    }

    if (!conversationId) {
      const newConv = await this.prisma.askConversation.create({
        data: {
          companyId,
          userId,
          title: rawQuestion.slice(0, 50),
        },
      });
      conversationId = newConv.id;
    }

    // Save user message
    await this.prisma.askMessage.create({
      data: {
        conversationId,
        sender: 'USER',
        content: rawQuestion,
      },
    });

    // 2. Small-talk check
    const smallTalk = AskNormalizer.detectSmallTalk(rawQuestion);
    if (smallTalk.isSmallTalk && smallTalk.reply) {
      const assistantMsg = await this.prisma.askMessage.create({
        data: {
          conversationId,
          sender: 'ASSISTANT',
          content: smallTalk.reply,
          suggestions: [
            'Total sales this month',
            'Who is on leave today?',
            'Show low stock items',
            'Cash position',
          ],
        },
      });

      await this.logQuery({
        conversationId,
        companyId,
        userId,
        queryText: rawQuestion,
        status: 'SUCCESS',
        durationMs: Date.now() - startTime,
      });

      return {
        conversationId,
        messageId: assistantMsg.id,
        answer: smallTalk.reply,
        suggestions: [
          'Total sales this month',
          'Who is on leave today?',
          'Show low stock items',
          'Cash position',
        ],
      };
    }

    const queryToMatch = smallTalk.queryRemainder || rawQuestion;
    const normalized = AskNormalizer.normalize(queryToMatch);

    // 3. Resolve enabled features for this tenant
    const disabledSettings = await this.prisma.featureSetting.findMany({
      where: { companyId, isEnabled: false },
      select: { featureCode: true },
    });
    const disabledCodes = new Set(disabledSettings.map((s) => s.featureCode));
    const allFeatureCodes = Object.values(FEATURE).map((f) => f.code as FeatureCode);
    const enabledFeatures = allFeatureCodes.filter((code) => !disabledCodes.has(code));

    // 4. Match intent
    const match = this.registry.match(normalized, enabledFeatures);

    if (!match) {
      const fallbackText =
        "I'm sorry, I couldn't recognize a specific question for that. Here are some things you can ask me:";
      const suggestions = [
        'Total sales this month',
        'Top customers',
        'Overdue invoices',
        'Attendance today',
        'Who is on leave today?',
        'Low stock items',
        'Cash position',
        'Expenses this month',
      ];

      const assistantMsg = await this.prisma.askMessage.create({
        data: {
          conversationId,
          sender: 'ASSISTANT',
          content: fallbackText,
          suggestions,
        },
      });

      await this.logQuery({
        conversationId,
        companyId,
        userId,
        queryText: rawQuestion,
        status: 'NO_INTENT',
        durationMs: Date.now() - startTime,
      });

      return {
        conversationId,
        messageId: assistantMsg.id,
        answer: fallbackText,
        suggestions,
      };
    }

    const { intent } = match;

    // 5. Check user permission
    if (intent.permission) {
      const hasPerm = await this.rbacService.hasPermission(userId, companyId, intent.permission);
      if (!hasPerm) {
        const deniedText = `You do not have permission (\`${intent.permission}\`) to view ${intent.title.toLowerCase()}.`;

        const assistantMsg = await this.prisma.askMessage.create({
          data: {
            conversationId,
            sender: 'ASSISTANT',
            content: deniedText,
            intentId: intent.id,
          },
        });

        await this.logQuery({
          conversationId,
          companyId,
          userId,
          queryText: rawQuestion,
          intentMatched: intent.id,
          status: 'PERMISSION_DENIED',
          durationMs: Date.now() - startTime,
        });

        return {
          conversationId,
          messageId: assistantMsg.id,
          answer: deniedText,
        };
      }
    }

    // 6. Extract slots
    const dateRange = SlotParser.parseDateRange(rawQuestion);
    const limit = SlotParser.parseNumber(rawQuestion, 5);
    const slots = { period: dateRange, limit };

    // 7. Execute handler
    let result: AskResult;
    try {
      result = await intent.handler({ companyId, userId, userPermissions: [] }, slots);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Error running intent handler ${intent.id}: ${errorMsg}`);
      const errorText = 'An error occurred while fetching information. Please try again later.';

      const assistantMsg = await this.prisma.askMessage.create({
        data: {
          conversationId,
          sender: 'ASSISTANT',
          content: errorText,
          intentId: intent.id,
        },
      });

      await this.logQuery({
        conversationId,
        companyId,
        userId,
        queryText: rawQuestion,
        intentMatched: intent.id,
        slots: slots as unknown as Prisma.InputJsonValue,
        status: 'ERROR',
        errorMessage: errorMsg,
        durationMs: Date.now() - startTime,
      });

      return {
        conversationId,
        messageId: assistantMsg.id,
        answer: errorText,
      };
    }

    // 8. Save assistant response & query log
    const assistantMsg = await this.prisma.askMessage.create({
      data: {
        conversationId,
        sender: 'ASSISTANT',
        content: result.answer,
        intentId: intent.id,
        data: (result.data as Prisma.InputJsonValue) || undefined,
        actions: (result.actions as unknown as Prisma.InputJsonValue) || undefined,
        suggestions: result.suggestions || intent.followUps || undefined,
      },
    });

    await this.logQuery({
      conversationId,
      companyId,
      userId,
      queryText: rawQuestion,
      intentMatched: intent.id,
      slots: slots as unknown as Prisma.InputJsonValue,
      status: 'SUCCESS',
      durationMs: Date.now() - startTime,
    });

    return {
      conversationId,
      messageId: assistantMsg.id,
      answer: result.answer,
      data: result.data,
      actions: result.actions,
      suggestions: result.suggestions || intent.followUps,
    };
  }

  /**
   * Records user feedback (thumbs up / thumbs down) for a message.
   */
  async recordFeedback(companyId: string, userId: string, dto: AskFeedbackDto) {
    const message = await this.prisma.askMessage.findUnique({
      where: { id: dto.messageId },
      include: { conversation: true },
    });

    if (!message || message.conversation.companyId !== companyId) {
      throw new NotFoundException('Message not found');
    }

    return this.prisma.askFeedback.create({
      data: {
        messageId: dto.messageId,
        userId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });
  }

  /**
   * Retrieves conversation list for current user.
   */
  async getConversations(companyId: string, userId: string, limit = 20) {
    return this.prisma.askConversation.findMany({
      where: { companyId, userId },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  /**
   * Retrieves messages for a specific conversation.
   */
  async getConversationMessages(companyId: string, userId: string, conversationId: string) {
    const conversation = await this.prisma.askConversation.findFirst({
      where: { id: conversationId, companyId, userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { feedbacks: true },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return conversation;
  }

  private async logQuery(data: {
    conversationId?: string;
    companyId: string;
    userId: string;
    queryText: string;
    intentMatched?: string;
    slots?: Prisma.InputJsonValue;
    status: string;
    errorMessage?: string;
    durationMs: number;
  }) {
    try {
      await this.prisma.askQueryLog.create({
        data: {
          conversationId: data.conversationId,
          companyId: data.companyId,
          userId: data.userId,
          queryText: data.queryText,
          intentMatched: data.intentMatched,
          slots: data.slots || undefined,
          status: data.status,
          errorMessage: data.errorMessage,
          durationMs: data.durationMs,
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Failed to write AskQueryLog: ${msg}`);
    }
  }
}
