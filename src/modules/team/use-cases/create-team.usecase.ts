import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { CreateTeamAsCoachDto } from '../dto/create-team-as-coach.dto';
import { TeamCreatedDto } from '../dto/team-created.dto';
import { Team } from '../entities/team.entity';
import { mapTeamToCreatedDto } from '../mappers/map-team-to-created.mapper';
import { TeamRepository } from '../repositories/team.repository';

@Injectable()
export class CreateTeamUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly coachProfileRepository: CoachProfileRepository,
  ) {}

  async executeForCoachUser(
    coachUserId: string,
    input: CreateTeamAsCoachDto,
  ): Promise<TeamCreatedDto> {
    const coachProfile =
      await this.coachProfileRepository.findByUserId(coachUserId);

    if (!coachProfile) {
      throw new NotFoundException('Coach profile not found');
    }

    const existingTeam = await this.teamRepository.findByCoachId(
      coachProfile.id,
    );

    if (existingTeam) {
      throw new BadRequestException('Coach already has a team');
    }

    const team = new Team();
    team.name = input.name;
    team.city = input.city ?? null;
    team.state = input.state ?? null;
    team.about = input.about ?? null;
    team.primaryColor = input.primaryColor ?? null;
    team.secondaryColor = input.secondaryColor ?? null;
    team.accentColor = input.accentColor ?? null;
    team.coach = coachProfile;
    team.owner = coachProfile.user;

    const saved = await this.teamRepository.create(team);

    return mapTeamToCreatedDto(saved);
  }
}
