import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserIsBanned1779756000000 implements MigrationInterface {
  name = 'AddUserIsBanned1779756000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "is_banned" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_banned"`);
  }
}
