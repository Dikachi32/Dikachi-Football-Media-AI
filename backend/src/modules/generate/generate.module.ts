import { Module } from '@nestjs/common';
import { GenerateService } from './generate.service';
import { GenerateController } from './generate.controller';
import { MatchesModule } from '../matches/matches.module';
import { TeamsModule } from '../teams/teams.module';
import { PlayersModule } from '../players/players.module';
import { AssetsModule } from '../assets/assets.module';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [
    MatchesModule,
    TeamsModule,
    PlayersModule,
    AssetsModule,
    CreditsModule,
  ],
  providers: [GenerateService],
  controllers: [GenerateController],
  exports: [GenerateService],
})
export class GenerateModule {}