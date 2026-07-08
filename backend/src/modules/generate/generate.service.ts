import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { OpenAiService } from '../../ai/openai/openai.service';
import { AnthropicService } from '../../ai/anthropic/anthropic.service';
import { FootballResearchService } from '../../football/football-research.service';
import { MatchesService } from '../matches/matches.service';
import { TeamsService } from '../teams/teams.service';
import { PlayersService } from '../players/players.service';
import { AssetsService } from '../assets/assets.service';
import { CreditsService } from '../credits/credits.service';
import { StorageService } from '../../storage/storage.service';
import { AssetType } from '../assets/entities/generated-asset.entity';
import {
  GenerateScriptDto,
  GeneratePosterDto,
  GenerateVoiceDto,
  GenerateVideoDto,
  GenerateMediaPackDto,
  GenerateAnalysisDto,
  ScriptType,
  PosterTemplate,
  VoiceAccent,
} from './dto/generate.dto';

// ── Voice map (OpenAI TTS voices per accent/type) ─────────────────────────────
const VOICE_MAP: Record<string, 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer'> = {
  male_african:   'onyx',
  male_british:   'echo',
  male_american:  'fable',
  female_african: 'nova',
  female_british: 'shimmer',
  female_american:'alloy',
};

@Injectable()
export class GenerateService {
  private readonly logger = new Logger(GenerateService.name);

  constructor(
    private readonly openai: OpenAiService,
    private readonly anthropic: AnthropicService,
    private readonly footballResearch: FootballResearchService,
    private readonly matchesService: MatchesService,
    private readonly teamsService: TeamsService,
    private readonly playersService: PlayersService,
    private readonly assetsService: AssetsService,
    private readonly creditsService: CreditsService,
    private readonly storageService: StorageService,
  ) {}

  // ── SCRIPT GENERATION ──────────────────────────────────────────────────────

  async generateScript(userId: string, dto: GenerateScriptDto) {
    await this.creditsService.consume(userId, 'script', `Generated ${dto.scriptType}`);

    const context = await this.buildContentContext(dto);
    const script = await this.anthropic.generateScript(context, dto.scriptType);

    const title = this.buildTitle(dto.scriptType, context);

    const asset = await this.assetsService.create({
      userId,
      matchId: dto.matchId,
      type: AssetType.SCRIPT,
      title,
      content: script,
      metadata: {
        scriptType: dto.scriptType,
        matchId: dto.matchId,
        teamId: dto.teamId,
        playerId: dto.playerId,
      },
      creditsCost: 1,
    });

    return asset;
  }

  // ── POSTER GENERATION ──────────────────────────────────────────────────────

  async generatePoster(userId: string, dto: GeneratePosterDto) {
    await this.creditsService.consume(userId, 'poster', `Generated ${dto.template}`);

    const prompt = await this.buildPosterPrompt(dto);
    const imageUrl = await this.openai.generateImage(prompt, '1024x1024');

    // Upload to R2
    const storedUrl = await this.storageService.uploadFromUrl(
      imageUrl,
      'posters',
    );

    const title = this.buildPosterTitle(dto);

    const asset = await this.assetsService.create({
      userId,
      matchId: dto.matchId,
      type: dto.template === PosterTemplate.THUMBNAIL
        ? AssetType.THUMBNAIL
        : dto.template === PosterTemplate.LINEUP
        ? AssetType.LINEUP
        : dto.template === PosterTemplate.PLAYER_MOTM
        ? AssetType.PLAYER_MOTM
        : dto.template === PosterTemplate.RESULT_GRAPHIC
        ? AssetType.RESULT_CARD
        : dto.template === PosterTemplate.WALLPAPER
        ? AssetType.WALLPAPER
        : AssetType.POSTER,
      title,
      fileUrl: storedUrl,
      metadata: { template: dto.template, matchId: dto.matchId, teamId: dto.teamId, playerId: dto.playerId },
      creditsCost: 5,
    });

    return asset;
  }

  // ── VOICE GENERATION ───────────────────────────────────────────────────────

  async generateVoice(userId: string, dto: GenerateVoiceDto) {
    await this.creditsService.consume(userId, 'voiceover', 'Generated voiceover');

    const voiceKey = `${dto.voiceType}_${dto.accent}`;
    const voice = VOICE_MAP[voiceKey] ?? 'onyx';

    const audioBuffer = await this.openai.generateSpeech(dto.text, voice);

    const storedUrl = await this.storageService.uploadFile(
      audioBuffer,
      'audio/mpeg',
      'voiceovers',
    );

    const asset = await this.assetsService.create({
      userId,
      matchId: dto.matchId,
      type: AssetType.VOICEOVER,
      title: `Voiceover — ${dto.voiceType} ${dto.accent}`,
      fileUrl: storedUrl,
      content: dto.text,
      metadata: {
        voiceType: dto.voiceType,
        accent: dto.accent,
        format: dto.format,
        characterCount: dto.text.length,
      },
      creditsCost: 10,
    });

    return asset;
  }

  // ── ANALYSIS GENERATION ────────────────────────────────────────────────────

  async generateAnalysis(userId: string, dto: GenerateAnalysisDto) {
    await this.creditsService.consume(userId, 'analysis', 'Generated match analysis');

    const match = await this.matchesService.findById(dto.matchId);

    const matchContext = this.buildMatchContextString(match);
    const analysis = await this.anthropic.generateMatchAnalysis(
      matchContext + (dto.focusArea ? `\n\nFocus: ${dto.focusArea}` : ''),
    );

    const title = `${match.homeTeam?.name} vs ${match.awayTeam?.name} — Match Analysis`;

    const asset = await this.assetsService.create({
      userId,
      matchId: dto.matchId,
      type: AssetType.ANALYSIS,
      title,
      content: analysis,
      metadata: { focusArea: dto.focusArea },
      creditsCost: 2,
    });

    return asset;
  }

  // ── SOCIAL POST GENERATION ─────────────────────────────────────────────────

  async generateSocialPost(
    userId: string,
    platform: string,
    context: string,
  ) {
    await this.creditsService.consume(userId, 'social_post', `Generated ${platform} post`);

    const post = await this.anthropic.generateSocialPost(context, platform);

    const asset = await this.assetsService.create({
      userId,
      type: AssetType.SOCIAL_POST,
      title: `${platform} Post`,
      content: post,
      metadata: { platform },
      creditsCost: 1,
    });

    return asset;
  }

  // ── MEDIA PACK GENERATION ──────────────────────────────────────────────────

  async generateMediaPack(userId: string, dto: GenerateMediaPackDto) {
    await this.creditsService.consume(userId, 'media_pack', 'Generated full media pack');

    const match = await this.matchesService.findById(dto.matchId);
    const matchTitle = `${match.homeTeam?.name} vs ${match.awayTeam?.name}`;
    const context = this.buildMatchContextString(match);

    const results: Record<string, unknown> = { matchTitle };
    const errors: string[] = [];

    // Generate scripts
    for (const scriptType of dto.scriptTypes) {
      try {
        const script = await this.anthropic.generateScript(context, scriptType);
        results[scriptType] = script;
      } catch (e) {
        errors.push(`${scriptType}: failed`);
        this.logger.warn(`Script generation failed for ${scriptType}`, e);
      }
    }

    // Generate poster
    if (dto.includePoster) {
      try {
        const prompt = `Professional football match poster for ${matchTitle}. Dark dramatic stadium atmosphere, both team colors prominent, bold typography, broadcast quality sports graphic design, 4K resolution.`;
        const imageUrl = await this.openai.generateImage(prompt, '1024x1024');
        results['poster_url'] = await this.storageService.uploadFromUrl(imageUrl, 'posters');
      } catch (e) {
        errors.push('poster: failed');
      }
    }

    // Generate voiceover (match preview)
    if (dto.includeVoiceover && results['match_preview']) {
      try {
        const previewText = String(results['match_preview']).slice(0, 2000);
        const audioBuffer = await this.openai.generateSpeech(previewText, 'onyx');
        results['voiceover_url'] = await this.storageService.uploadFile(
          audioBuffer, 'audio/mpeg', 'voiceovers',
        );
      } catch (e) {
        errors.push('voiceover: failed');
      }
    }

    // Save media pack asset
    const asset = await this.assetsService.create({
      userId,
      matchId: dto.matchId,
      type: AssetType.MEDIA_PACK,
      title: `${matchTitle} — Full Media Pack`,
      content: JSON.stringify(results),
      metadata: {
        matchTitle,
        scriptsGenerated: dto.scriptTypes,
        includedPoster: dto.includePoster,
        includedVoiceover: dto.includeVoiceover,
        errors,
      },
      creditsCost: 50,
    });

    return { asset, results, errors };
  }

  // ── PRIVATE HELPERS ────────────────────────────────────────────────────────

  private async buildContentContext(dto: GenerateScriptDto): Promise<string> {
    const parts: string[] = [];

    if (dto.matchId) {
      try {
        const match = await this.matchesService.findById(dto.matchId);
        parts.push(this.buildMatchContextString(match));
      } catch {
        this.logger.warn(`Match ${dto.matchId} not found for context`);
      }
    }

    if (dto.teamId) {
      try {
        const team = await this.teamsService.findById(dto.teamId);
        parts.push(
          `Team: ${team.name} (${team.country})\n` +
          `Competition: ${team.competition?.name ?? 'Unknown'}\n` +
          (team.recentForm ? `Recent Form: ${team.recentForm}\n` : ''),
        );
      } catch {
        this.logger.warn(`Team ${dto.teamId} not found for context`);
      }
    }

    if (dto.playerId) {
      try {
        const player = await this.playersService.findById(dto.playerId);
        parts.push(
          `Player: ${player.name}\n` +
          `Position: ${player.position ?? 'Unknown'}\n` +
          `Nationality: ${player.nationality ?? 'Unknown'}\n` +
          `Club: ${player.team?.name ?? 'Unknown'}\n`,
        );
      } catch {
        this.logger.warn(`Player ${dto.playerId} not found for context`);
      }
    }

    if (dto.additionalContext) {
      parts.push(`Additional context: ${dto.additionalContext}`);
    }

    return parts.join('\n\n') || 'General football content';
  }

  private buildMatchContextString(match: {
    homeTeam?: { name?: string };
    awayTeam?: { name?: string };
    competition?: { name?: string };
    matchDate?: Date | string;
    homeScore?: number;
    awayScore?: number;
    venue?: string;
    status?: string;
    round?: string;
  }): string {
    return (
      `Match: ${match.homeTeam?.name ?? 'Home'} vs ${match.awayTeam?.name ?? 'Away'}\n` +
      `Competition: ${match.competition?.name ?? 'Unknown'}\n` +
      (match.round ? `Round: ${match.round}\n` : '') +
      (match.matchDate ? `Date: ${new Date(match.matchDate).toDateString()}\n` : '') +
      (match.venue ? `Venue: ${match.venue}\n` : '') +
      (match.homeScore !== undefined && match.awayScore !== undefined
        ? `Score: ${match.homeTeam?.name} ${match.homeScore} – ${match.awayScore} ${match.awayTeam?.name}\n`
        : '') +
      `Status: ${match.status ?? 'scheduled'}`
    );
  }

  private async buildPosterPrompt(dto: GeneratePosterDto): Promise<string> {
    const base = 'Highly professional, broadcast-quality football sports graphic design. Dark dramatic background with stadium atmosphere. Bold modern typography. 4K resolution.';

    if (dto.matchId) {
      try {
        const match = await this.matchesService.findById(dto.matchId);
        const vs = `${match.homeTeam?.name} vs ${match.awayTeam?.name}`;
        switch (dto.template) {
          case PosterTemplate.MATCH_POSTER:
            return `Football match poster: ${vs}. ${match.competition?.name}. Stadium crowd in background. Both team logos prominent. ${base}`;
          case PosterTemplate.RESULT_GRAPHIC:
            return `Football result graphic: ${vs}. Final score ${match.homeScore ?? 0}-${match.awayScore ?? 0}. Celebration atmosphere. ${base}`;
          case PosterTemplate.LINEUP:
            return `Football lineup graphic: ${vs}. Formation and squad list design. Clean tactical layout. ${base}`;
          case PosterTemplate.THUMBNAIL:
            return `YouTube thumbnail for ${vs}. Dramatic lighting, text overlay space, click-worthy sports content design. ${base}`;
          default:
            return `Football graphic for ${vs}. ${base}`;
        }
      } catch {
        return `Football ${dto.template} poster. ${base}`;
      }
    }

    if (dto.playerId) {
      try {
        const player = await this.playersService.findById(dto.playerId);
        switch (dto.template) {
          case PosterTemplate.PLAYER_POSTER:
            return `Football player poster: ${player.name}, ${player.position}, ${player.team?.name}. Action pose, dramatic lighting, player stats overlay. ${base}`;
          case PosterTemplate.PLAYER_MOTM:
            return `Player of the Match graphic: ${player.name}. Gold award design, trophy elements, performance highlights. ${base}`;
          case PosterTemplate.PLAYER_CARD:
            return `Football trading card design: ${player.name}, ${player.position}. Stats layout, team colors, premium card finish. ${base}`;
          case PosterTemplate.WALLPAPER:
            return `Football desktop wallpaper: ${player.name}. Epic stadium backdrop, dynamic pose, team colors. 16:9 widescreen. ${base}`;
          default:
            return `Football graphic featuring ${player.name}. ${base}`;
        }
      } catch {
        return `Football ${dto.template} graphic. ${base}`;
      }
    }

    if (dto.customText) {
      return `Football graphic: "${dto.customText}". ${base}`;
    }

    return `Premium football sports graphic. ${dto.template} style. ${base}`;
  }

  private buildPosterTitle(dto: GeneratePosterDto): string {
    const templateLabel: Record<string, string> = {
      match_poster: 'Match Poster',
      player_poster: 'Player Poster',
      wallpaper: 'Wallpaper',
      player_card: 'Player Card',
      lineup: 'Lineup Graphic',
      result_graphic: 'Result Graphic',
      player_motm: 'Player of the Match',
      thumbnail: 'Thumbnail',
    };
    return `${templateLabel[dto.template] ?? 'Graphic'} — ${dto.customText ?? new Date().toLocaleDateString()}`;
  }

  private buildTitle(scriptType: string, context: string): string {
    const labels: Record<string, string> = {
      tiktok_script: 'TikTok Script',
      youtube_script: 'YouTube Script',
      facebook_post: 'Facebook Post',
      instagram_caption: 'Instagram Caption',
      x_post: 'X Post',
      blog_article: 'Blog Article',
      match_preview: 'Match Preview',
      match_review: 'Match Review',
      player_spotlight: 'Player Spotlight',
      tactical_analysis: 'Tactical Analysis',
      transfer_news: 'Transfer News',
      top_10_list: 'Top 10 List',
    };
    return `${labels[scriptType] ?? 'Generated Content'} — ${new Date().toLocaleDateString()}`;
  }
}