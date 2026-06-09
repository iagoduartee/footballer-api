import { Match } from '../../match/entities/match.entity';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { FeedEventType } from '../enums/feed-event-type.enum';
import { buildFeedItemsForFinishedMatch } from './build-feed-items-for-finished-match';

describe('buildFeedItemsForFinishedMatch', () => {
  it('publishes only the highest-ranked global achievement per player', () => {
    const match = createMatch();
    const stat = createStat({
      playerId: 'player-1',
      goals: 3,
      assists: 2,
      systemRating: 9.5,
    });
    const achievements = [
      createAchievement('player-1', match.id, PlayerAchievementType.HAT_TRICK, 3),
      createAchievement(
        'player-1',
        match.id,
        PlayerAchievementType.PLAYMAKER,
        2,
      ),
      createAchievement(
        'player-1',
        match.id,
        PlayerAchievementType.ELITE_PERFORMANCE,
        null,
      ),
      createAchievement(
        'player-1',
        match.id,
        PlayerAchievementType.STRONG_PERFORMANCE,
        null,
      ),
    ];
    const items = buildFeedItemsForFinishedMatch({
      match,
      playedStats: [stat],
      achievements,
    });
    const achievementItems = items.filter(
      (item) => item.eventType === FeedEventType.ACHIEVEMENT_UNLOCKED,
    );
    expect(achievementItems).toHaveLength(1);
    expect(achievementItems[0].payload.achievementType).toBe(
      PlayerAchievementType.HAT_TRICK,
    );
    expect(achievementItems[0].payload).toMatchObject({
      teamAName: 'Team A',
      teamBName: 'Team B',
      teamAScore: 3,
      teamBScore: 0,
      tournamentName: 'Copa',
    });
  });

  it('includes match score context in mvp payload', () => {
    const match = createMatch();
    const stat = createStat({
      playerId: 'player-1',
      systemRating: 8.4,
      isMvp: true,
    });
    const items = buildFeedItemsForFinishedMatch({
      match,
      playedStats: [stat],
      achievements: [],
    });
    const mvpItem = items.find((item) => item.eventType === FeedEventType.MVP_EARNED);
    expect(mvpItem).toBeDefined();
    expect(mvpItem?.payload).toMatchObject({
      teamAName: 'Team A',
      teamBName: 'Team B',
      teamAScore: 3,
      teamBScore: 0,
      rating: 8.4,
    });
  });

  it('does not generate HIGH_PERFORMANCE_MATCH items', () => {
    const match = createMatch();
    const stat = createStat({ playerId: 'player-1', goals: 3 });
    const items = buildFeedItemsForFinishedMatch({
      match,
      playedStats: [stat],
      achievements: [
        createAchievement('player-1', match.id, PlayerAchievementType.HAT_TRICK, 3),
      ],
    });
    expect(
      items.some(
        (item) => item.eventType === FeedEventType.HIGH_PERFORMANCE_MATCH,
      ),
    ).toBe(false);
  });
});

function createMatch(): Match {
  const match = new Match();
  match.id = 'match-id';
  match.teamAScore = 3;
  match.teamBScore = 0;
  match.matchDate = new Date('2026-06-01T12:00:00.000Z');
  match.teamA = { id: 'team-a-id', name: 'Team A' } as Team;
  match.teamB = { id: 'team-b-id', name: 'Team B' } as Team;
  match.tournament = { id: 'tournament-id', name: 'Copa' } as Tournament;
  return match;
}

function createStat(input: {
  playerId: string;
  goals?: number;
  assists?: number;
  systemRating?: number;
  isMvp?: boolean;
}): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.goals = input.goals ?? 0;
  stat.assists = input.assists ?? 0;
  stat.systemRating = input.systemRating ?? 7;
  stat.isMvp = input.isMvp ?? false;
  stat.didPlay = true;
  stat.player = { id: input.playerId } as PlayerProfile;
  stat.team = { id: 'team-a-id', name: 'Team A' } as Team;
  stat.match = createMatch();
  return stat;
}

function createAchievement(
  playerId: string,
  matchId: string,
  achievementType: PlayerAchievementType,
  value: number | null,
): PlayerAchievement {
  const achievement = new PlayerAchievement();
  achievement.player = { id: playerId } as PlayerAchievement['player'];
  achievement.match = { id: matchId } as PlayerAchievement['match'];
  achievement.achievementType = achievementType;
  achievement.value = value;
  return achievement;
}
