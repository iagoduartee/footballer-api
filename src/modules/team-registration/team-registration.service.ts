import { Injectable } from '@nestjs/common';
import { TeamRegistrationDetailDto } from './dto/team-registration-detail.dto';
import { TeamRegistrationWithTeamDetailDto } from './dto/team-registration-with-team-detail.dto';
import { TeamRegistrationWithTournamentDetailDto } from './dto/team-registration-with-tournament-detail.dto';
import { RegistrationStatus } from './enums/registration-status.enum';
import { ApproveTeamRegistrationUseCase } from './use-cases/approve-team-registration.usecase';
import { CreateTeamRegistrationAsCoachUseCase } from './use-cases/create-team-registration-as-coach.usecase';
import { GetMyTeamRegistrationsAsCoachUseCase } from './use-cases/get-my-team-registrations-as-coach.usecase';
import { GetTournamentTeamRegistrationsAsOrganizerUseCase } from './use-cases/get-tournament-team-registrations-as-organizer.usecase';
import { RejectTeamRegistrationUseCase } from './use-cases/reject-team-registration.usecase';

@Injectable()
export class TeamRegistrationService {
  constructor(
    private readonly createTeamRegistrationAsCoachUseCase: CreateTeamRegistrationAsCoachUseCase,
    private readonly getMyTeamRegistrationsAsCoachUseCase: GetMyTeamRegistrationsAsCoachUseCase,
    private readonly getTournamentTeamRegistrationsAsOrganizerUseCase: GetTournamentTeamRegistrationsAsOrganizerUseCase,
    private readonly approveTeamRegistrationUseCase: ApproveTeamRegistrationUseCase,
    private readonly rejectTeamRegistrationUseCase: RejectTeamRegistrationUseCase,
  ) {}

  async registerTeamForTournamentAsCoach(
    userId: string,
    tournamentId: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.createTeamRegistrationAsCoachUseCase.executeByUserId(
      userId,
      tournamentId,
    );
  }

  async getMyRegistrationsAsCoach(
    userId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistrationWithTournamentDetailDto[]> {
    return this.getMyTeamRegistrationsAsCoachUseCase.executeByUserId(
      userId,
      status,
    );
  }

  async getTournamentRegistrationsAsOrganizer(
    userId: string,
    tournamentId: string,
    status?: RegistrationStatus,
  ): Promise<TeamRegistrationWithTeamDetailDto[]> {
    return this.getTournamentTeamRegistrationsAsOrganizerUseCase.executeByUserId(
      userId,
      tournamentId,
      status,
    );
  }

  async approveRegistrationAsOrganizer(
    userId: string,
    registrationId: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.approveTeamRegistrationUseCase.executeByUserId(
      userId,
      registrationId,
    );
  }

  async rejectRegistrationAsOrganizer(
    userId: string,
    registrationId: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.rejectTeamRegistrationUseCase.executeByUserId(
      userId,
      registrationId,
    );
  }
}
