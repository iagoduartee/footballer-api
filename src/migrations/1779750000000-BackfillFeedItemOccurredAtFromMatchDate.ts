import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillFeedItemOccurredAtFromMatchDate1779750000000
  implements MigrationInterface
{
  name = 'BackfillFeedItemOccurredAtFromMatchDate1779750000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE feed_items fi
      SET occurred_at = m.match_date
      FROM matches m
      WHERE fi.match_id = m.id
        AND m.match_date IS NOT NULL
        AND fi.occurred_at > m.match_date
    `);
  }

  public async down(): Promise<void> {
    // Non-reversible data correction.
  }
}
