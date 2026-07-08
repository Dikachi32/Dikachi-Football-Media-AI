import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreditsService } from './credits.service';

@ApiTags('Credits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('credits')
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get('balance')
  async getBalance(@Request() req: { user: { id: string } }) {
    const balance = await this.creditsService.getBalance(req.user.id);
    return { success: true, data: { balance } };
  }

  @Get('history')
  async getHistory(
    @Request() req: { user: { id: string } },
    @Query('limit') limit?: number,
  ) {
    const history = await this.creditsService.getHistory(req.user.id, limit);
    return { success: true, data: history };
  }
}