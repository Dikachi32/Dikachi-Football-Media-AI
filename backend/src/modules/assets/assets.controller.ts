import {
  Controller,
  Get,
  Delete,
  Param,
  Query,
  UseGuards,
  Request,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AssetsService } from './assets.service';
import { AssetType } from './entities/generated-asset.entity';

@ApiTags('Assets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  @ApiQuery({ name: 'type', required: false, enum: AssetType })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Request() req: { user: { id: string } },
    @Query('type') type?: AssetType,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.assetsService.findAllByUser(req.user.id, {
      type,
      page,
      limit,
    });
    return { success: true, data: result.data, total: result.total };
  }

  @Get('summary')
  async getSummary(@Request() req: { user: { id: string } }) {
    const data = await this.assetsService.getUsageSummary(req.user.id);
    return { success: true, data };
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.assetsService.findById(id, req.user.id);
    return { success: true, data };
  }

  @Post(':id/download')
  @HttpCode(HttpStatus.OK)
  async trackDownload(@Param('id') id: string) {
    await this.assetsService.incrementDownload(id);
    return { success: true };
  }

  @Delete(':id')
  async delete(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    await this.assetsService.delete(id, req.user.id);
    return { success: true, message: 'Asset deleted' };
  }
}