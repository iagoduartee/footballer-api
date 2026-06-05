import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTournamentCityAndState1779739800000 implements MigrationInterface {
  name = 'AddTournamentCityAndState1779739800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "city" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "state" varchar(2) NOT NULL DEFAULT ''`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "state"`);
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "city"`);
  }
}
