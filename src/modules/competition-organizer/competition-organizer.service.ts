import { Injectable } from '@nestjs/common';
import { CompetitionOrganizerDashboardDto } from './dto/competition-organizer-dashboard.dto';
import { CompetitionOrganizerDetailDto } from './dto/competition-organizer-detail.dto';
import { CreateCompetitionOrganizerDto } from './dto/create-competition-organizer.dto';
import { CreateCompetitionOrganizerUseCase } from './use-cases/create-competition-organizer.usecase';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';
import { GetCompetitionOrganizerDashboardUseCase } from './use-cases/get-competition-organizer-dashboard.usecase';
import { GetMyTournamentsUseCase } from './use-cases/get-my-tournaments.usecase';
import { OrganizerTournamentDetailDto } from './dto/organizer-tournament-detail.dto';

@Injectable()
export class CompetitionOrganizerService {
  constructor(
    private readonly createCompetitionOrganizerUseCase: CreateCompetitionOrganizerUseCase,
    private readonly findCompetitionOrganizerByIdUseCase: FindCompetitionOrganizerByIdUseCase,
    private readonly getCompetitionOrganizerDashboardUseCase: GetCompetitionOrganizerDashboardUseCase,
    private readonly getMyTournamentsUseCase: GetMyTournamentsUseCase,
  ) {}

  async create(
    ownerUserId: string,
    input: CreateCompetitionOrganizerDto,
  ): Promise<CompetitionOrganizerDetailDto> {
    return this.createCompetitionOrganizerUseCase.execute(ownerUserId, input);
  }

  async findById(id: string): Promise<CompetitionOrganizerDetailDto> {
    return this.findCompetitionOrganizerByIdUseCase.execute(id);
  }

  async getMyHome(userId: string): Promise<CompetitionOrganizerDashboardDto> {
    return this.getCompetitionOrganizerDashboardUseCase.executeByOwnerUserId(
      userId,
    );
  }

  async getMyTournaments(
    userId: string,
  ): Promise<OrganizerTournamentDetailDto[]> {
    return this.getMyTournamentsUseCase.execute(userId);
  }
}
