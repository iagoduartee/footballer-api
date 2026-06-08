import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePostMatchExperiences1779747600000
  implements MigrationInterface
{
  name = 'CreatePostMatchExperiences1779747600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "post_match_experiences" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "player_id" uuid NOT NULL,
        "match_id" uuid NOT NULL,
        "previous_average_rating" numeric,
        "seen_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_post_match_experiences" PRIMARY KEY ("id"),
        CONSTRAINT "FK_post_match_experiences_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_post_match_experiences_match" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_post_match_experiences_player_match" UNIQUE ("player_id", "match_id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_post_match_experiences_player_unseen" ON "post_match_experiences" ("player_id", "seen_at", "created_at" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_post_match_experiences_match_id" ON "post_match_experiences" ("match_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_post_match_experiences_match_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_post_match_experiences_player_unseen"`,
    );
    await queryRunner.query(`DROP TABLE "post_match_experiences"`);
  }
}
