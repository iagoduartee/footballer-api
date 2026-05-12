import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreatePlayerProfileDto {
  @IsUUID('4')
  userId: string;

  @IsOptional()
  @IsString()
  position?: string;

  @IsOptional()
  @IsString()
  foot?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(400)
  height?: number;

  @IsOptional()
  @IsBoolean()
  isAvailableForOffers?: boolean;
}
