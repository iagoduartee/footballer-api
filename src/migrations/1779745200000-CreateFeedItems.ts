import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFeedItems1779745200000 implements MigrationInterface {
  name = 'CreateFeedItems1779745200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "feed_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "event_type" varchar(50) NOT NULL,
        "source_key" varchar(255) NOT NULL,
        "occurred_at" timestamp NOT NULL,
        "player_id" uuid,
        "team_id" uuid,
        "match_id" uuid,
        "payload" jsonb NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_feed_items" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_feed_items_source_key" UNIQUE ("source_key"),
        CONSTRAINT "FK_feed_items_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_feed_items_team" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_feed_items_match" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_feed_items_occurred_at_id" ON "feed_items" ("occurred_at" DESC, "id" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_feed_items_match_id" ON "feed_items" ("match_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_feed_items_match_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_feed_items_occurred_at_id"`);
    await queryRunner.query(`DROP TABLE "feed_items"`);
  }
}
