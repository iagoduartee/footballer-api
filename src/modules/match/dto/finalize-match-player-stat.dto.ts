import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsUUID, Min } from 'class-validator';

function toBoolean(value: unknown): boolean {
  if (value === true || value === 'true' || value === 1 || value === '1') {
    return true;
  }
  if (value === false || value === 'false' || value === 0 || value === '0') {
    return false;
  }
  return value as boolean;
}

export class FinalizeMatchPlayerStatDto {
  @IsUUID('4')
  playerId: string;

  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  didPlay: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  goals: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  assists: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  yellowCards: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  redCards: number;

  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isMvp: boolean;
}
