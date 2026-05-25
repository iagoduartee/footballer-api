import { Module } from '@nestjs/common';
import { TeamModule } from '../team/team.module';
import { TournamentModule } from '../tournament/tournament.module';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { MatchRepository } from './repositories/match.repository';
import { TypeOrmMatchRepository } from './repositories/typeorm-match.repository';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';

@Module({
  imports: [TournamentModule, TeamModule],
  controllers: [MatchController],
  providers: [
    MatchService,
    FindMatchByIdUseCase,
    {
      provide: MatchRepository,
      useClass: TypeOrmMatchRepository,
    },
  ],
  exports: [MatchService, MatchRepository],
})
export class MatchModule {}
