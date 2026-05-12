import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Bases que já aplicaram `1746288000000` com `birthdate` nullable:
 * preenche linhas antigas e impõe NOT NULL.
 */
export class UsersBirthdateNotNull1746290100000 implements MigrationInterface {
  name = 'UsersBirthdateNotNull1746290100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "users" SET "birthdate" = '1990-01-01' WHERE "birthdate" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "birthdate" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "birthdate" DROP NOT NULL`,
    );
  }
}
