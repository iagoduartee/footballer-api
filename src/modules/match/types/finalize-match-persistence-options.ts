import { RepositoryOptions } from '../../../common/database/repository-options';

export type PreMatchAverageRatingsByPlayerId = Map<string, number | null>;

export type FinalizeMatchPersistenceOptions = RepositoryOptions & {
  preMatchAverageByPlayerId?: PreMatchAverageRatingsByPlayerId;
};
