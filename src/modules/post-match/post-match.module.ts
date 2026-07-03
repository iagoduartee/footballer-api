import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchModule } from '../match/match.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerAchievementModule } from '../player-achievement/player-achievement.module';
import { PlayerStatsModule } from '../player-stats/player-stats.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { PostMatchController } from './post-match.controller';
import { PostMatchService } from './post-match.service';
import { PostMatchExperienceRepository } from './repositories/post-match-experience.repository';
import { TypeOrmPostMatchExperienceRepository } from './repositories/typeorm-post-match-experience.repository';
import { CreatePostMatchExperiencesForFinishedMatchUseCase } from './use-cases/create-post-match-experiences-for-finished-match.usecase';
import { BuildPostMatchExperienceDtoUseCase } from './use-cases/build-post-match-experience-dto.usecase';
import { GetLatestUnseenPostMatchExperienceUseCase } from './use-cases/get-latest-unseen-post-match-experience.usecase';
import { MarkPostMatchExperienceSeenUseCase } from './use-cases/mark-post-match-experience-seen.usecase';

@Module({
  imports: [
    AuthModule,
    ProfilesInfraModule,
    forwardRef(() => MatchModule),
    forwardRef(() => MatchPlayerStatsModule),
    PlayerAchievementModule,
    PlayerStatsModule,
  ],
  controllers: [PostMatchController],
  providers: [
    PostMatchService,
    CreatePostMatchExperiencesForFinishedMatchUseCase,
    BuildPostMatchExperienceDtoUseCase,
    GetLatestUnseenPostMatchExperienceUseCase,
    MarkPostMatchExperienceSeenUseCase,
    {
      provide: PostMatchExperienceRepository,
      useClass: TypeOrmPostMatchExperienceRepository,
    },
  ],
  exports: [
    PostMatchExperienceRepository,
    CreatePostMatchExperiencesForFinishedMatchUseCase,
    BuildPostMatchExperienceDtoUseCase,
  ],
})
export class PostMatchModule {}
