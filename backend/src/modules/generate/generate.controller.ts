import {
  Controller, Post, Body, UseGuards,
  Request, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GenerateService } from './generate.service';
import {
  GenerateScriptDto,
  GeneratePosterDto,
  GenerateVoiceDto,
  GenerateVideoDto,
  GenerateMediaPackDto,
  GenerateAnalysisDto,
} from './dto/generate.dto';

@ApiTags('Generate')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('generate')
export class GenerateController {
  constructor(private readonly generateService: GenerateService) {}

  @Post('script')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate football script/content' })
  async generateScript(
    @Body() dto: GenerateScriptDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.generateService.generateScript(req.user.id, dto);
    return { success: true, data };
  }

  @Post('poster')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate football poster/graphic' })
  async generatePoster(
    @Body() dto: GeneratePosterDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.generateService.generatePoster(req.user.id, dto);
    return { success: true, data };
  }

  @Post('voice')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate football voiceover' })
  async generateVoice(
    @Body() dto: GenerateVoiceDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.generateService.generateVoice(req.user.id, dto);
    return { success: true, data };
  }

  @Post('analysis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate deep match analysis' })
  async generateAnalysis(
    @Body() dto: GenerateAnalysisDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.generateService.generateAnalysis(req.user.id, dto);
    return { success: true, data };
  }

  @Post('media-pack')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate full football media pack' })
  async generateMediaPack(
    @Body() dto: GenerateMediaPackDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.generateService.generateMediaPack(req.user.id, dto);
    return { success: true, data };
  }
}