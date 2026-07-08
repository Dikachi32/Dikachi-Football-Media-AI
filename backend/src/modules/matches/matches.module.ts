import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from './entities/match.entity';
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';
import { MatchSyncService } from './match-sync.service';
import { TeamsModule } from '../teams/teams.module';
import { CompetitionsModule } from '../competitions/competitions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Match]),
    TeamsModule,
    CompetitionsModule,
  ],
  providers: [MatchesService, MatchSyncService],
  controllers: [MatchesController],
  exports: [MatchesService, MatchSyncService],
})
export class MatchesModule {}