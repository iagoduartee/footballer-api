import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMatchEvaluations1779740400000 implements MigrationInterface {
  name = 'CreateMatchEvaluations1779740400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "match_evaluations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "match_id" uuid NOT NULL,
        "coach_profile_id" uuid NOT NULL,
        "is_submitted" boolean NOT NULL DEFAULT false,
        "submitted_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_match_evaluations" PRIMARY KEY ("id"),
        CONSTRAINT "FK_match_evaluations_match" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_match_evaluations_coach_profile" FOREIGN KEY ("coach_profile_id") REFERENCES "coach_profiles"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_match_evaluations_match_coach" UNIQUE ("match_id", "coach_profile_id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_match_evaluations_match_id" ON "match_evaluations" ("match_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_match_evaluations_match_id"`,
    );
    await queryRunner.query(`DROP TABLE "match_evaluations"`);
  }
}
