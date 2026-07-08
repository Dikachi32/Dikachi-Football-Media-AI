import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CompetitionsService } from './competitions.service';

@ApiTags('Competitions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('competitions')
export class CompetitionsController {
  constructor(private readonly competitionsService: CompetitionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active competitions' })
  async findAll() {
    const data = await this.competitionsService.findAll();
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get competition by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.competitionsService.findById(id);
    return { success: true, data };
  }
}