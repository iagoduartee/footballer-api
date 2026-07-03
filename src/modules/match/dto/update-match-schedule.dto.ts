import { IsDateString, IsOptional, IsString } from 'class-validator';

export class UpdateMatchScheduleDto {
  @IsOptional()
  @IsDateString({ strict: true })
  matchDate?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
