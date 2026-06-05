import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateCoachProfileDto {
  @IsOptional()
  @IsString()
  licenseLevel?: string;

  @IsOptional()
  @IsBoolean()
  isAvailableForOffers?: boolean;
}
