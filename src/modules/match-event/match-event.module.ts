import { forwardRef, Module } from '@nestjs/common';
import { MatchModule } from '../match/match.module';
import { MatchEventRepository } from './repositories/match-event.repository';
import { TypeOrmMatchEventRepository } from './repositories/typeorm-match-event.repository';
import { CreateMatchEventsForFinishedMatchUseCase } from './use-cases/create-match-events-for-finished-match.usecase';

@Module({
  imports: [forwardRef(() => MatchModule)],
  providers: [
    CreateMatchEventsForFinishedMatchUseCase,
    {
      provide: MatchEventRepository,
      useClass: TypeOrmMatchEventRepository,
    },
  ],
  exports: [MatchEventRepository, CreateMatchEventsForFinishedMatchUseCase],
})
export class MatchEventModule {}
