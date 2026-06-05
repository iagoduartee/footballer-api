import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerPosition } from '../enums/player-position.enum';
import { normalizePositionQuery } from '../utils/normalize-position-query';
import {
  normalizeOptionalBoolean,
  normalizeOptionalText,
  normalizeOptionalUppercaseText,
} from '../utils/query-param-normalizers';

export class PlayerDiscoverFiltersQueryDto {
  @Transform(({ value }) => normalizePositionQuery(value))
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsEnum(PlayerPosition, { each: true })
  position?: PlayerPosition[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minRating?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minGoals?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minAssists?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  maxAge?: number;

  @Transform(({ value }) => normalizeOptionalText(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;

  @Transform(({ value }) => normalizeOptionalUppercaseText(value))
  @IsOptional()
  @IsEnum(BrazilianState)
  state?: BrazilianState;

  @Transform(({ value }) => normalizeOptionalBoolean(value))
  @IsOptional()
  @IsBoolean()
  isAvailableForOffers?: boolean;

  @Transform(({ value }) => normalizeOptionalBoolean(value))
  @IsOptional()
  @IsBoolean()
  onlyWithAchievements?: boolean;

  @IsOptional()
  @IsEnum(DiscoverPlayersSort)
  sort?: DiscoverPlayersSort;
}
