import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenamePlayerStatsRatingColumnsAndAddMatchesPlayed1779743400000
  implements MigrationInterface
{
  name = 'RenamePlayerStatsRatingColumnsAndAddMatchesPlayed1779743400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      RENAME COLUMN "evaluation_sum" TO "rating_sum"
    `);
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      RENAME COLUMN "evaluation_count" TO "rating_count"
    `);
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      ADD COLUMN "matches_played" integer NOT NULL DEFAULT 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      DROP COLUMN "matches_played"
    `);
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      RENAME COLUMN "rating_count" TO "evaluation_count"
    `);
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      RENAME COLUMN "rating_sum" TO "evaluation_sum"
    `);
  }
}
