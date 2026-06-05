import {
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../../common/auth/current-user-id.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { TeamRegistrationDetailDto } from './dto/team-registration-detail.dto';
import { TeamRegistrationWithTeamDetailDto } from './dto/team-registration-with-team-detail.dto';
import { TeamRegistrationWithTournamentDetailDto } from './dto/team-registration-with-tournament-detail.dto';
import { RegistrationStatus } from './enums/registration-status.enum';
import { TeamRegistrationService } from './team-registration.service';

@Controller('team-registrations')
export class TeamRegistrationController {
  constructor(
    private readonly teamRegistrationService: TeamRegistrationService,
  ) {}

  @Post('coach/tournaments/:tournamentId/register')
  @UseGuards(JwtAuthGuard)
  async registerTeamForTournamentAsCoach(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.teamRegistrationService.registerTeamForTournamentAsCoach(
      userId,
      tournamentId,
    );
  }

  @Get('coach/registrations')
  @UseGuards(JwtAuthGuard)
  async getMyRegistrationsAsCoach(
    @CurrentUserId() userId: string,
    @Query(
      'status',
      new ParseEnumPipe(RegistrationStatus, { optional: true }),
    )
    status: RegistrationStatus | undefined,
  ): Promise<TeamRegistrationWithTournamentDetailDto[]> {
    return this.teamRegistrationService.getMyRegistrationsAsCoach(
      userId,
      status,
    );
  }

  @Get('organizer/tournaments/:tournamentId/registrations')
  @UseGuards(JwtAuthGuard)
  async getTournamentRegistrationsAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('tournamentId', ParseUUIDPipe) tournamentId: string,
    @Query(
      'status',
      new ParseEnumPipe(RegistrationStatus, { optional: true }),
    )
    status: RegistrationStatus | undefined,
  ): Promise<TeamRegistrationWithTeamDetailDto[]> {
    return this.teamRegistrationService.getTournamentRegistrationsAsOrganizer(
      userId,
      tournamentId,
      status,
    );
  }

  @Post('organizer/registrations/:id/approve')
  @UseGuards(JwtAuthGuard)
  async approveRegistrationAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.teamRegistrationService.approveRegistrationAsOrganizer(
      userId,
      id,
    );
  }

  @Post('organizer/registrations/:id/reject')
  @UseGuards(JwtAuthGuard)
  async rejectRegistrationAsOrganizer(
    @CurrentUserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TeamRegistrationDetailDto> {
    return this.teamRegistrationService.rejectRegistrationAsOrganizer(
      userId,
      id,
    );
  }
}
