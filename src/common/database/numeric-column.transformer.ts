import { ValueTransformer } from 'typeorm';

/** Converts PostgreSQL numeric columns to JavaScript numbers on read. */
export const numericColumnTransformer: ValueTransformer = {
  to(value: number | null): number | null {
    return value;
  },
  from(value: string | null): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    return parseFloat(value);
  },
};
