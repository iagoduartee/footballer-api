import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBestRatingToPlayerStats1779752000000
  implements MigrationInterface
{
  name = 'AddBestRatingToPlayerStats1779752000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      ADD COLUMN "best_rating" numeric NULL
    `);
    await queryRunner.query(`
      UPDATE "player_stats" ps
      SET "best_rating" = sub.max_rating
      FROM (
        SELECT mps.player_id, MAX(mps.system_rating) AS max_rating
        FROM "match_player_stats" mps
        INNER JOIN "matches" m ON m.id = mps.match_id
        WHERE mps.did_play = true
          AND mps.system_rating IS NOT NULL
          AND m.status = 'FINISHED'
        GROUP BY mps.player_id
      ) sub
      WHERE ps.player_id = sub.player_id
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_stats"
      DROP COLUMN "best_rating"
    `);
  }
}
