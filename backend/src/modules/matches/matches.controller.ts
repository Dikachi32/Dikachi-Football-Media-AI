import {
  Controller,
  Get,
  Param,
  Query,
  Post,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MatchesService } from './matches.service';
import { MatchSyncService } from './match-sync.service';
import { MatchStatus } from './entities/match.entity';

@ApiTags('Matches')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('matches')
export class MatchesController {
  constructor(
    private readonly matchesService: MatchesService,
    private readonly matchSyncService: MatchSyncService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all matches with filters' })
  @ApiQuery({ name: 'competitionId', required: false })
  @ApiQuery({ name: 'teamId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: MatchStatus })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('competitionId') competitionId?: number,
    @Query('teamId') teamId?: number,
    @Query('status') status?: MatchStatus,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.matchesService.findAll({
      competitionId,
      teamId,
      status,
      dateFrom,
      dateTo,
      page,
      limit,
    });
    return { success: true, data: result.data, total: result.total };
  }

  @Get('today')
  @ApiOperation({ summary: "Get today's matches" })
  async getToday() {
    const data = await this.matchesService.getTodaysMatches();
    return { success: true, data };
  }

  @Get('live')
  @ApiOperation({ summary: 'Get live matches' })
  async getLive() {
    const data = await this.matchesService.getLiveMatches();
    return { success: true, data };
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming matches' })
  async getUpcoming(@Query('days') days?: number) {
    const data = await this.matchesService.getUpcomingMatches(days);
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get match by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.matchesService.findById(id);
    return { success: true, data };
  }

  @Post('sync/today')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Sync today's fixtures from API-Football" })
  async syncToday() {
    const count = await this.matchSyncService.syncTodaysFixtures();
    return { success: true, message: `Synced ${count} fixtures` };
  }

  @Post('sync/:competitionApiId/:season')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync fixtures for a specific competition and season' })
  async syncCompetition(
    @Param('competitionApiId', ParseIntPipe) competitionApiId: number,
    @Param('season', ParseIntPipe) season: number,
  ) {
    const count = await this.matchSyncService.syncFixturesForCompetition(
      competitionApiId,
      season,
    );
    return { success: true, message: `Synced ${count} fixtures` };
  }
}