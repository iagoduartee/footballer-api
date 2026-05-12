import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCoachProfileDto {
  @IsUUID('4')
  userId: string;

  @IsOptional()
  @IsString()
  licenseLevel?: string;

  @IsOptional()
  @IsBoolean()
  isAvailableForOffers?: boolean;
}
