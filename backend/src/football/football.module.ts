import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FootballApiService } from './football-api.service';
import { FootballResearchService } from './football-research.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [FootballApiService, FootballResearchService],
  exports: [FootballApiService, FootballResearchService],
})
export class FootballModule {}