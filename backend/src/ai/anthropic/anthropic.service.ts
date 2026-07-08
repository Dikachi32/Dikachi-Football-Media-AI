import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

@Injectable()
export class AnthropicService {
  private readonly client: Anthropic;
  private readonly logger = new Logger(AnthropicService.name);

  // Claude Sonnet 4 — primary for deep analysis
  private readonly MODEL = 'claude-sonnet-4-20250514';

  constructor(private readonly configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
    });
  }

  async generateAnalysis(
    systemPrompt: string,
    userPrompt: string,
    maxTokens = 4000
  ): Promise<string> {
    try {
      const message = await this.client.messages.create({
        model: this.MODEL,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const textBlock = message.content.find((block) => block.type === 'text');
      return textBlock && textBlock.type === 'text' ? textBlock.text : '';
    } catch (error) {
      this.logger.error('Anthropic generation failed', error);
      throw error;
    }
  }

  async generateScript(
    matchContext: string,
    scriptType: string
  ): Promise<string> {
    const systemPrompt = `You are an elite football media scriptwriter for Dikachi Football Media AI. 
You create engaging, professional football content for social media creators, bloggers, and analysts.
Always write in an energetic, authoritative sports commentary style.
Never include markdown formatting in scripts — plain text only.`;

    const userPrompt = `Write a ${scriptType} script for the following football context:\n\n${matchContext}`;

    return this.generateAnalysis(systemPrompt, userPrompt, 3000);
  }

  async generateMatchAnalysis(matchData: string): Promise<string> {
    const systemPrompt = `You are a world-class football tactical analyst for Dikachi Football Media AI. 
Provide deep, insightful match analysis covering tactics, key battles, formation analysis, and predictions.
Structure your response with clear sections. Be specific, data-driven, and professional.`;

    const userPrompt = `Provide a comprehensive match analysis for:\n\n${matchData}`;

    return this.generateAnalysis(systemPrompt, userPrompt, 4000);
  }

  async generateSocialPost(
    context: string,
    platform: string
  ): Promise<string> {
    const systemPrompt = `You are a football social media expert for Dikachi Football Media AI.
Create high-engagement posts optimized for ${platform}. 
Include relevant hashtags and emojis. Keep tone energetic and fan-focused.`;

    const userPrompt = `Create a ${platform} post for:\n\n${context}`;

    return this.generateAnalysis(systemPrompt, userPrompt, 1000);
  }
}