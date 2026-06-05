import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTeamCityStateAndAbout1779742200000 implements MigrationInterface {
  name = 'AddTeamCityStateAndAbout1779742200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "teams" ADD COLUMN "city" text`);
    await queryRunner.query(
      `ALTER TABLE "teams" ADD COLUMN "state" varchar(2)`,
    );
    await queryRunner.query(`ALTER TABLE "teams" ADD COLUMN "about" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "about"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "state"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "city"`);
  }
}
