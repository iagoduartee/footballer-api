import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSystemRatingToMatchPlayerStats1779742800000
  implements MigrationInterface
{
  name = 'AddSystemRatingToMatchPlayerStats1779742800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      ADD COLUMN "system_rating" numeric NULL
    `);
    await queryRunner.query(`
      UPDATE "match_player_stats"
      SET "system_rating" = ROUND(
        (
          6.0
          + ("goals" * 0.7)
          + ("assists" * 0.5)
          + (CASE WHEN "is_mvp" THEN 1.0 ELSE 0 END)
          - ("yellow_cards" * 0.3)
          - ("red_cards" * 1.5)
        )::numeric,
        1
      )
      WHERE "did_play" = true
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      DROP COLUMN "system_rating"
    `);
  }
}
