import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixFeedItemOccurredAtForFutureMatchDates1779751000000
  implements MigrationInterface
{
  name = 'FixFeedItemOccurredAtForFutureMatchDates1779751000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Finished matches may still carry a scheduled match_date in the future.
    // Feed timestamps should reflect when the event was published, not the schedule.
    await queryRunner.query(`
      UPDATE feed_items fi
      SET occurred_at = fi.created_at
      FROM matches m
      WHERE fi.match_id = m.id
        AND m.status = 'FINISHED'
        AND fi.occurred_at > fi.created_at
    `);

    await queryRunner.query(`
      UPDATE feed_items
      SET occurred_at = created_at
      WHERE match_id IS NULL
        AND occurred_at > created_at
    `);
  }

  public async down(): Promise<void> {
    // Non-reversible data correction.
  }
}
