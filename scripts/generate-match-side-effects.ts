import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { GenerateFeedEventsForFinishedMatchUseCase } from '../src/modules/feed/use-cases/generate-feed-events-for-finished-match.usecase';
import { MatchStatus } from '../src/modules/match/enums/match-status.enum';
import { MatchRepository } from '../src/modules/match/repositories/match.repository';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from '../src/modules/player-achievement/use-cases/create-player-achievements-for-finished-match.usecase';

const DEFAULT_TOURNAMENT_ID = '6884e5c7-9273-4678-b373-b6ccf2fbb81c';

async function main(): Promise<void> {
  const tournamentId = process.env.TOURNAMENT_ID ?? DEFAULT_TOURNAMENT_ID;
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const matchRepository = app.get(MatchRepository);
    const createAchievementsUseCase = app.get(
      CreatePlayerAchievementsForFinishedMatchUseCase,
    );
    const generateFeedUseCase = app.get(
      GenerateFeedEventsForFinishedMatchUseCase,
    );

    const matches = await matchRepository.findAllByTournamentId(tournamentId);
    const finishedMatches = matches.filter(
      (match) => match.status === MatchStatus.FINISHED,
    );

    if (finishedMatches.length === 0) {
      console.log('Nenhuma partida finalizada encontrada.');
      return;
    }

    let totalAchievements = 0;
    let totalFeedItems = 0;

    for (const match of finishedMatches) {
      const achievements = await createAchievementsUseCase.execute(match.id);
      const feedItems = await generateFeedUseCase.execute(match.id);
      totalAchievements += achievements.length;
      totalFeedItems += feedItems.length;
      console.log(
        `Partida ${match.id}: ${achievements.length} achievements, ${feedItems.length} feed items`,
      );
    }

    console.log(
      `Concluído: ${finishedMatches.length} partidas, ${totalAchievements} achievements, ${totalFeedItems} feed items.`,
    );
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
