import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePlayerAchievements1779744600000
  implements MigrationInterface
{
  name = 'CreatePlayerAchievements1779744600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "player_achievements" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "player_id" uuid NOT NULL,
        "match_id" uuid NOT NULL,
        "achievement_type" varchar(50) NOT NULL,
        "value" integer,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_player_achievements" PRIMARY KEY ("id"),
        CONSTRAINT "FK_player_achievements_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_player_achievements_match" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_player_achievements_player_match_type" UNIQUE ("player_id", "match_id", "achievement_type")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_player_achievements_match_id" ON "player_achievements" ("match_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_player_achievements_player_id" ON "player_achievements" ("player_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_player_achievements_player_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_player_achievements_match_id"`,
    );
    await queryRunner.query(`DROP TABLE "player_achievements"`);
  }
}
