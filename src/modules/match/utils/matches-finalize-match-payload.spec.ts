import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { FinalizeMatchAsOrganizerDto } from '../dto/finalize-match-as-organizer.dto';
import { Match } from '../entities/match.entity';
import { matchesFinalizeMatchPayload } from './matches-finalize-match-payload';

describe('matchesFinalizeMatchPayload', () => {
  it('returns true when scores and all persisted player stats match input', () => {
    const match = createMatch({ teamAScore: 2, teamBScore: 1 });
    const existingStats = [
      createPersistedStat('player-a-id', {
        didPlay: true,
        goals: 1,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      }),
    ];
    const input = createInput();

    const actual = matchesFinalizeMatchPayload(match, existingStats, input);

    expect(actual).toBe(true);
  });

  it('returns true when scores match and input player has no persisted stat yet', () => {
    const match = createMatch({ teamAScore: 2, teamBScore: 1 });
    const input = createInput();

    const actual = matchesFinalizeMatchPayload(match, [], input);

    expect(actual).toBe(true);
  });

  it('returns false when team scores differ', () => {
    const match = createMatch({ teamAScore: 3, teamBScore: 1 });
    const input = createInput();

    const actual = matchesFinalizeMatchPayload(match, [], input);

    expect(actual).toBe(false);
  });

  it('returns false when a persisted player stat differs from input', () => {
    const match = createMatch({ teamAScore: 2, teamBScore: 1 });
    const existingStats = [
      createPersistedStat('player-a-id', {
        didPlay: true,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      }),
    ];
    const input = createInput();

    const actual = matchesFinalizeMatchPayload(match, existingStats, input);

    expect(actual).toBe(false);
  });
});

function createMatch(overrides: Partial<Match> = {}): Match {
  const match = new Match();
  match.teamAScore = 2;
  match.teamBScore = 1;
  Object.assign(match, overrides);
  return match;
}

function createPersistedStat(
  playerId: string,
  values: {
    didPlay: boolean;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
    isMvp: boolean;
  },
): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.player = { id: playerId } as PlayerProfile;
  stat.didPlay = values.didPlay;
  stat.goals = values.goals;
  stat.assists = values.assists;
  stat.yellowCards = values.yellowCards;
  stat.redCards = values.redCards;
  stat.isMvp = values.isMvp;
  return stat;
}

function createInput(): FinalizeMatchAsOrganizerDto {
  return {
    teamAScore: 2,
    teamBScore: 1,
    playerStats: [
      {
        playerId: 'player-a-id',
        didPlay: true,
        goals: 1,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        isMvp: true,
      },
      {
        playerId: 'player-b-id',
        didPlay: true,
        goals: 0,
        assists: 1,
        yellowCards: 0,
        redCards: 0,
        isMvp: false,
      },
    ],
  };
}
