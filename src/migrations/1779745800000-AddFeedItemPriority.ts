import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFeedItemPriority1779745800000 implements MigrationInterface {
  name = 'AddFeedItemPriority1779745800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "feed_items"
      ADD COLUMN "priority" varchar(10) NOT NULL DEFAULT 'MEDIUM'
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'HIGH'
      WHERE "event_type" IN ('MATCH_RESULT', 'MVP_EARNED')
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'LOW'
      WHERE "event_type" IN ('PLAYER_RATING_HIGHLIGHT', 'WINNING_STREAK')
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_feed_items_priority_occurred_at" ON "feed_items" ("priority", "occurred_at" DESC)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_feed_items_priority_occurred_at"`,
    );
    await queryRunner.query(`ALTER TABLE "feed_items" DROP COLUMN "priority"`);
  }
}
