import { MigrationInterface, QueryRunner } from 'typeorm';

export class PlanningAndCalendarPhase2Phase31748900000000 implements MigrationInterface {
  name = 'PlanningAndCalendarPhase2Phase31748900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Alter planning_runs to match new schema
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "scheduled_slots" jsonb`);
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "life_area_deviations" jsonb`);
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "conflict_count" integer NOT NULL DEFAULT 0`);
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMPTZ DEFAULT now()`);

    // Remove old columns if they exist
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "input_snapshot"`);
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "output_summary"`);

    // calendar_integrations: already defined in ORM entity, ensure table exists
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "calendar_integrations" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "provider" varchar(50) NOT NULL,
        "access_token_encrypted" text NOT NULL DEFAULT '',
        "refresh_token_encrypted" text,
        "token_expires_at" TIMESTAMPTZ,
        "calendar_id" varchar(255),
        "is_active" boolean NOT NULL DEFAULT true,
        "last_synced_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_calendar_integrations_user_provider" UNIQUE ("user_id", "provider")
      )
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_calendar_integrations_user_id" ON "calendar_integrations" ("user_id")`);

    // external_calendar_events
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "external_calendar_events" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "integration_id" uuid NOT NULL REFERENCES "calendar_integrations"("id") ON DELETE CASCADE,
        "external_event_id" varchar(255) NOT NULL,
        "summary" varchar(255),
        "starts_at" TIMESTAMPTZ NOT NULL,
        "ends_at" TIMESTAMPTZ NOT NULL,
        "is_all_day" boolean NOT NULL DEFAULT false,
        "is_busy" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_ext_events_integration_external" UNIQUE ("integration_id", "external_event_id")
      )
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_ext_events_integration_starts" ON "external_calendar_events" ("integration_id", "starts_at")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "external_calendar_events"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "calendar_integrations"`);
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "input_snapshot" jsonb`);
    await queryRunner.query(`ALTER TABLE "planning_runs" ADD COLUMN IF NOT EXISTS "output_summary" jsonb`);
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "scheduled_slots"`);
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "life_area_deviations"`);
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "conflict_count"`);
    await queryRunner.query(`ALTER TABLE "planning_runs" DROP COLUMN IF EXISTS "updated_at"`);
  }
}
