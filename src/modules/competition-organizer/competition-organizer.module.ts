import { Module } from '@nestjs/common';
import { CompetitionOrganizerController } from './competition-organizer.controller';
import { CompetitionOrganizerService } from './competition-organizer.service';
import { CompetitionOrganizerRepository } from './repositories/competition-organizer.repository';
import { TypeOrmCompetitionOrganizerRepository } from './repositories/typeorm-competition-organizer.repository';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';

@Module({
  controllers: [CompetitionOrganizerController],
  providers: [
    CompetitionOrganizerService,
    FindCompetitionOrganizerByIdUseCase,
    {
      provide: CompetitionOrganizerRepository,
      useClass: TypeOrmCompetitionOrganizerRepository,
    },
  ],
  exports: [CompetitionOrganizerService, CompetitionOrganizerRepository],
})
export class CompetitionOrganizerModule {}
