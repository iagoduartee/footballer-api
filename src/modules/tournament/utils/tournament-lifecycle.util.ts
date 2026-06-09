import { BadRequestException } from '@nestjs/common';
import { TournamentStatus } from '../enums/tournament-status.enum';

export function assertTournamentAllowsMatchFinalization(
  status: TournamentStatus,
): void {
  if (status === TournamentStatus.UPCOMING) {
    throw new BadRequestException('Tournament has not started yet.');
  }
  if (status === TournamentStatus.FINISHED) {
    throw new BadRequestException('Tournament already finished.');
  }
  if (status === TournamentStatus.CANCELED) {
    throw new BadRequestException('Tournament has been canceled.');
  }
}

export function assertTournamentAllowsMatchScheduling(
  status: TournamentStatus,
): void {
  if (status === TournamentStatus.FINISHED) {
    throw new BadRequestException('Tournament already finished.');
  }
  if (status === TournamentStatus.CANCELED) {
    throw new BadRequestException('Tournament has been canceled.');
  }
}

export function assertTournamentAllowsRegistrationChanges(
  status: TournamentStatus,
): void {
  if (status === TournamentStatus.FINISHED) {
    throw new BadRequestException('Tournament already finished.');
  }
  if (status === TournamentStatus.CANCELED) {
    throw new BadRequestException('Tournament has been canceled.');
  }
}
