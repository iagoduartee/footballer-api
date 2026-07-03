import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { MatchRepository } from '../../match/repositories/match.repository';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TournamentStandingDto } from '../dto/tournament-standing.dto';
import { TournamentRepository } from '../repositories/tournament.repository';

const WIN_POINTS = 3;
const DRAW_POINTS = 1;

type StandingAccumulator = {
  teamId: string;
  teamName: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsScored: number;
  goalsConceded: number;
  points: number;
  yellowCards: number;
  redCards: number;
};

@Injectable()
export class GetTournamentStandingsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(tournamentId: string): Promise<TournamentStandingDto[]> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const approvedRegistrations =
      await this.teamRegistrationRepository.findByTournamentId(
        tournamentId,
        RegistrationStatus.APPROVED,
      );
    const standings = new Map<string, StandingAccumulator>();
    for (const registration of approvedRegistrations) {
      standings.set(registration.team.id, {
        teamId: registration.team.id,
        teamName: registration.team.name,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsScored: 0,
        goalsConceded: 0,
        points: 0,
        yellowCards: 0,
        redCards: 0,
      });
    }
    const matches = await this.matchRepository.findAllByTournamentId(tournamentId);
    for (const match of matches) {
      if (match.status !== MatchStatus.FINISHED) {
        continue;
      }
      if (match.teamAScore == null || match.teamBScore == null) {
        continue;
      }
      const teamA = standings.get(match.teamA.id);
      const teamB = standings.get(match.teamB.id);
      if (!teamA || !teamB) {
        continue;
      }
      teamA.played++;
      teamB.played++;
      teamA.goalsScored += match.teamAScore;
      teamA.goalsConceded += match.teamBScore;
      teamB.goalsScored += match.teamBScore;
      teamB.goalsConceded += match.teamAScore;
      if (match.teamAScore > match.teamBScore) {
        teamA.wins++;
        teamA.points += WIN_POINTS;
        teamB.losses++;
      } else if (match.teamAScore < match.teamBScore) {
        teamB.wins++;
        teamB.points += WIN_POINTS;
        teamA.losses++;
      } else {
        teamA.draws++;
        teamB.draws++;
        teamA.points += DRAW_POINTS;
        teamB.points += DRAW_POINTS;
      }
    }
    const cardTotals =
      await this.matchPlayerStatRepository.findTeamCardTotalsByTournamentId(
        tournamentId,
      );
    for (const cardTotal of cardTotals) {
      const standing = standings.get(cardTotal.teamId);
      if (!standing) {
        continue;
      }
      standing.yellowCards = cardTotal.yellowCards;
      standing.redCards = cardTotal.redCards;
    }
    const sorted = [...standings.values()].sort((left, right) => {
      const goalDifferenceLeft = left.goalsScored - left.goalsConceded;
      const goalDifferenceRight = right.goalsScored - right.goalsConceded;
      return (
        right.points - left.points ||
        goalDifferenceRight - goalDifferenceLeft ||
        right.goalsScored - left.goalsScored ||
        left.redCards - right.redCards ||
        left.yellowCards - right.yellowCards
      );
    });
    return sorted.map((standing, index) => {
      const dto = new TournamentStandingDto();
      dto.position = index + 1;
      dto.teamId = standing.teamId;
      dto.teamName = standing.teamName;
      dto.played = standing.played;
      dto.wins = standing.wins;
      dto.draws = standing.draws;
      dto.losses = standing.losses;
      dto.goalsScored = standing.goalsScored;
      dto.goalsConceded = standing.goalsConceded;
      dto.goalDifference = standing.goalsScored - standing.goalsConceded;
      dto.points = standing.points;
      dto.yellowCards = standing.yellowCards;
      dto.redCards = standing.redCards;
      return dto;
    });
  }
}
