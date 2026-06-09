import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMatchEvents1779748200000 implements MigrationInterface {
  name = 'CreateMatchEvents1779748200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "match_events" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "match_id" uuid NOT NULL,
        "team_id" uuid NOT NULL,
        "player_id" uuid NOT NULL,
        "type" varchar(20) NOT NULL,
        "minute" integer NOT NULL,
        "related_player_id" uuid,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_match_events" PRIMARY KEY ("id"),
        CONSTRAINT "FK_match_events_match" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_match_events_team" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_match_events_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_match_events_related_player" FOREIGN KEY ("related_player_id") REFERENCES "player_profiles"("id") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_match_events_match_id_minute" ON "match_events" ("match_id", "minute")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_match_events_match_id_minute"`);
    await queryRunner.query(`DROP TABLE "match_events"`);
  }
}
