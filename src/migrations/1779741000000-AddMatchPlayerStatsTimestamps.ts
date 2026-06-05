import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMatchPlayerStatsTimestamps1779741000000
  implements MigrationInterface
{
  name = 'AddMatchPlayerStatsTimestamps1779741000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      ADD COLUMN "created_at" timestamp NOT NULL DEFAULT now()
    `);
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      ADD COLUMN "updated_at" timestamp NOT NULL DEFAULT now()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      DROP COLUMN "updated_at"
    `);
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      DROP COLUMN "created_at"
    `);
  }
}
