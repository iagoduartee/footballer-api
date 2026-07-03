import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentRound } from '../entities/tournament-round.entity';
import { Tournament } from '../entities/tournament.entity';
import { LeagueFormat } from '../enums/league-format.enum';
import { TournamentRoundRepository } from '../repositories/tournament-round.repository';
import { generateRoundRobinFixtures } from '../utils/generate-round-robin-fixtures.util';

@Injectable()
export class GenerateLeagueFixturesUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly teamRepository: TeamRepository,
    private readonly tournamentRoundRepository: TournamentRoundRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async execute(tournament: Tournament): Promise<void> {
    if (tournament.leagueFormat !== LeagueFormat.SINGLE_LEG) {
      throw new Error('Only single-leg league format is supported');
    }
    const approvedRegistrations =
      await this.teamRegistrationRepository.findByTournamentId(
        tournament.id,
        RegistrationStatus.APPROVED,
      );
    const teamIds = approvedRegistrations.map((registration) => registration.team.id);
    const fixtures = generateRoundRobinFixtures(teamIds);
    if (fixtures.length === 0) {
      return;
    }
    const teamsById = new Map(
      (await Promise.all(teamIds.map((teamId) => this.teamRepository.findById(teamId))))
        .filter((team): team is NonNullable<typeof team> => team != null)
        .map((team) => [team.id, team]),
    );
    await this.dataSource.transaction(async (manager) => {
      const roundNumbers = [...new Set(fixtures.map((fixture) => fixture.roundNumber))];
      const rounds = roundNumbers.map((roundNumber) => {
        const round = new TournamentRound();
        round.tournament = tournament;
        round.roundNumber = roundNumber;
        return round;
      });
      const savedRounds = await this.tournamentRoundRepository.createMany(rounds, {
        manager,
      });
      const roundsByNumber = new Map(
        savedRounds.map((round) => [round.roundNumber, round]),
      );
      const matches = fixtures.map((fixture) => {
        const teamA = teamsById.get(fixture.homeTeamId);
        const teamB = teamsById.get(fixture.awayTeamId);
        const round = roundsByNumber.get(fixture.roundNumber);
        if (!teamA || !teamB || !round) {
          throw new Error('Failed to resolve fixture teams or round');
        }
        const match = new Match();
        match.tournament = tournament;
        match.teamA = teamA;
        match.teamB = teamB;
        match.round = round;
        match.matchDate = null;
        match.location = null;
        match.teamAScore = null;
        match.teamBScore = null;
        match.status = MatchStatus.CREATED;
        return match;
      });
      await this.matchRepository.createMany(matches, { manager });
    });
  }
}
