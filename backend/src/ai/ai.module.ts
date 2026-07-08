import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OpenAiService } from './openai/openai.service';
import { AnthropicService } from './anthropic/anthropic.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [OpenAiService, AnthropicService],
  exports: [OpenAiService, AnthropicService],
})
export class AiModule {}