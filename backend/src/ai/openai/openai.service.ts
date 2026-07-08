import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class OpenAiService {
  private readonly client: OpenAI;
  private readonly logger = new Logger(OpenAiService.name);

  constructor(private readonly configService: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
      organization:
        this.configService.get<string>('OPENAI_ORG_ID') || undefined,
    });
  }

  // Text generation (GPT-4o)
  async generateText(
    systemPrompt: string,
    userPrompt: string,
    maxTokens = 2000,
  ): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      this.logger.error('OpenAI text generation failed', error);
      throw error;
    }
  }

  // Image generation (DALL·E 3)
  async generateImage(
    prompt: string,
    size: '1024x1024' | '1792x1024' | '1024x1792' = '1024x1024',
  ): Promise<string> {
    try {
      const response = await this.client.images.generate({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size,
        quality: 'standard',
        response_format: 'url',
      });

      const imageData = response.data;
      if (!imageData || imageData.length === 0) return '';
      return imageData[0]?.url || '';
    } catch (error) {
      this.logger.error('OpenAI image generation failed', error);
      throw error;
    }
  }

  // Text to Speech (TTS-1)
  async generateSpeech(
    text: string,
    voice:
      | 'alloy'
      | 'echo'
      | 'fable'
      | 'onyx'
      | 'nova'
      | 'shimmer' = 'onyx',
  ): Promise<Buffer> {
    try {
      const response = await this.client.audio.speech.create({
        model: 'tts-1',
        input: text,
        voice,
        response_format: 'mp3',
      });

      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (error) {
      this.logger.error('OpenAI TTS generation failed', error);
      throw error;
    }
  }
}