import { join } from 'path';
import { DataSource } from 'typeorm';

/**
 * TypeORM CLI entrypoint (`migration:run`, `migration:generate`, etc.).
 * Set `DATABASE_URL` in the environment (e.g. from `.env` via your shell or a tool).
 */
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [join(__dirname, '**/*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  migrationsTableName: 'typeorm_migrations',
});
