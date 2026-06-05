import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerHomeRecentMatchDto } from '../dto/player-home-recent-match.dto';
import { PlayerHomeRecentMatchOpponentDto } from '../dto/player-home-recent-match-opponent.dto';
import { PlayerHomeRecentMatchTournamentDto } from '../dto/player-home-recent-match-tournament.dto';
import { resolvePlayerMatchContext } from '../utils/player-home-match-stats';

export function mapMatchPlayerStatToPlayerHomeRecentMatchDto(
  stat: MatchPlayerStat,
  playerPosition: string | null,
): PlayerHomeRecentMatchDto {
  const context = resolvePlayerMatchContext(stat);

  const opponent = new PlayerHomeRecentMatchOpponentDto();
  opponent.id = context.opponent.id;
  opponent.name = context.opponent.name;

  const tournament = new PlayerHomeRecentMatchTournamentDto();
  tournament.id = stat.match.tournament.id;
  tournament.name = stat.match.tournament.name;

  const dto = new PlayerHomeRecentMatchDto();
  dto.matchId = stat.match.id;
  dto.matchDate = stat.match.matchDate
    ? stat.match.matchDate.toISOString()
    : null;
  dto.opponent = opponent;
  dto.isHome = context.isHome;
  dto.tournament = tournament;
  dto.result = context.result;
  dto.playerTeamScore = context.playerTeamScore;
  dto.opponentScore = context.opponentScore;
  dto.position = playerPosition;
  dto.goals = stat.goals;
  dto.assists = stat.assists;
  dto.yellowCards = stat.yellowCards;
  dto.redCards = stat.redCards;
  dto.isMvp = stat.isMvp;
  if (stat.systemRating != null) {
    dto.systemRating = stat.systemRating;
  }

  return dto;
}
