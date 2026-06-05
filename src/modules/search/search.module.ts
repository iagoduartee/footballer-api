import { Module } from '@nestjs/common';
import { CoachModule } from '../coach/coach.module';
import { PlayerModule } from '../player/player.module';
import { TeamModule } from '../team/team.module';
import { TournamentModule } from '../tournament/tournament.module';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { GlobalSearchUseCase } from './use-cases/global-search.usecase';

@Module({
  imports: [PlayerModule, CoachModule, TeamModule, TournamentModule],
  controllers: [SearchController],
  providers: [SearchService, GlobalSearchUseCase],
})
export class SearchModule {}
