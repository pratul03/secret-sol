import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, PermissionGuard, FeatureGuard } from '@/core/rbac';
import { RequireFeature } from '@/core/common/decorators/require-feature.decorator';
import { FEATURE } from '@/core/common/constants/feature.constants';
import { CompanyContextService } from '../company/company-context.service';
import { AskService } from './ask.service';
import { AskFeedbackDto, AskQuestionDto } from './dto';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@Controller('api/v1/ask')
@UseGuards(JwtAuthGuard, PermissionGuard, FeatureGuard)
@RequireFeature(FEATURE.ASK_AI)
export class AskController {
  constructor(
    private readonly askService: AskService,
    private readonly companyContext: CompanyContextService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async ask(@Body() dto: AskQuestionDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId || this.companyContext.getUserId() || '';

    return this.askService.processQuestion(companyId, userId, dto);
  }

  @Post('feedback')
  @HttpCode(HttpStatus.OK)
  async feedback(@Body() dto: AskFeedbackDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId || this.companyContext.getUserId() || '';

    return this.askService.recordFeedback(companyId, userId, dto);
  }

  @Get('conversations')
  async getConversations(@Query('limit') limit: string, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId || this.companyContext.getUserId() || '';

    const parsedLimit = limit ? parseInt(limit, 10) : 20;
    return this.askService.getConversations(companyId, userId, parsedLimit);
  }

  @Get('conversations/:id')
  async getConversationMessages(@Param('id') id: string, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId || this.companyContext.getUserId() || '';

    return this.askService.getConversationMessages(companyId, userId, id);
  }
}
