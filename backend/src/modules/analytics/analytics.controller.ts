import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';
import { UsersService } from '../users/users.service';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly usersService: UsersService,
  ) {}

  @Get('summary')
  async getSummary(@Request() req: { user: { id: string } }) {
    const user = await this.usersService.findById(req.user.id);
    const data = await this.analyticsService.getSummary(req.user.id, user.credits);
    return { success: true, data };
  }
}