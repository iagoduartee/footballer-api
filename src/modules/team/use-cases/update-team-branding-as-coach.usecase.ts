import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { UpdateTeamBrandingAsCoachDto } from '../dto/update-team-branding-as-coach.dto';
import { TeamDetailWithPlayersDto } from '../dto/team-detail-with-players.dto';
import { TeamRepository } from '../repositories/team.repository';
import { GetTeamWithRosterUseCase } from './get-team-with-roster.usecase';

@Injectable()
export class UpdateTeamBrandingAsCoachUseCase {
  constructor(
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly teamRepository: TeamRepository,
    private readonly getTeamWithRosterUseCase: GetTeamWithRosterUseCase,
  ) {}

  async executeByUserId(
    userId: string,
    input: UpdateTeamBrandingAsCoachDto,
  ): Promise<TeamDetailWithPlayersDto> {
    const coach = await this.coachProfileRepository.findByUserId(userId);
    if (!coach) {
      throw new NotFoundException('Coach profile not found');
    }

    const team = await this.teamRepository.findByCoachId(coach.id);
    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }

    if (
      input.primaryColor === undefined &&
      input.secondaryColor === undefined &&
      input.accentColor === undefined
    ) {
      throw new BadRequestException('At least one branding field is required');
    }

    if (input.primaryColor !== undefined) {
      team.primaryColor = input.primaryColor;
    }
    if (input.secondaryColor !== undefined) {
      team.secondaryColor = input.secondaryColor;
    }
    if (input.accentColor !== undefined) {
      team.accentColor = input.accentColor;
    }

    await this.teamRepository.save(team);
    return this.getTeamWithRosterUseCase.execute(team.id);
  }
}
