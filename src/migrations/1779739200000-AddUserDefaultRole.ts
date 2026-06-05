import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserDefaultRole1779739200000 implements MigrationInterface {
  name = 'AddUserDefaultRole1779739200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "default_role" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "CHK_users_default_role" CHECK ("default_role" IS NULL OR "default_role" IN ('PLAYER', 'COACH', 'COMPETITION_ORGANIZER'))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "CHK_users_default_role"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "default_role"`);
  }
}
