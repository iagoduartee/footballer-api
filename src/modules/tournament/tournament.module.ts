import { Module } from '@nestjs/common';
import { TournamentController } from './tournament.controller';
import { TournamentService } from './tournament.service';
import { TournamentRepository } from './repositories/tournament.repository';
import { TypeOrmTournamentRepository } from './repositories/typeorm-tournament.repository';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';

@Module({
  controllers: [TournamentController],
  providers: [
    TournamentService,
    FindTournamentByIdUseCase,
    {
      provide: TournamentRepository,
      useClass: TypeOrmTournamentRepository,
    },
  ],
  exports: [TournamentService, TournamentRepository],
})
export class TournamentModule {}
