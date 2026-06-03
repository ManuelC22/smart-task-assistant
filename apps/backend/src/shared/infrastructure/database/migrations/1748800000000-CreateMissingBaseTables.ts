import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Creates all base tables that were not created by the initial DB setup:
 *   - availability_windows
 *   - planning_runs
 *   - task_schedule_blocks
 *
 * calendar_integrations and external_calendar_events are handled by
 * the 1748900000000-PlanningAndCalendarPhase2Phase3 migration.
 *
 * The existing tables (users, refresh_tokens, user_profiles,
 * work_schedule_profiles, life_area_targets, tasks, audit_logs)
 * were already created outside of migrations (direct DDL), so
 * this migration only adds what is missing.
 */
export class CreateMissingBaseTables1748800000000 implements MigrationInterface {
  name = 'CreateMissingBaseTables1748800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // availability_windows — belongs to work_schedule_profiles
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "availability_windows" (
        "id"                       uuid         NOT NULL DEFAULT gen_random_uuid(),
        "work_schedule_profile_id" uuid         NOT NULL,
        "day_of_week"              smallint     NOT NULL,
        "start_time"               time         NOT NULL,
        "end_time"                 time         NOT NULL,
        "is_available"             boolean      NOT NULL DEFAULT true,
        "created_at"               TIMESTAMPTZ  NOT NULL DEFAULT now(),
        "updated_at"               TIMESTAMPTZ  NOT NULL DEFAULT now(),
        CONSTRAINT "PK_availability_windows" PRIMARY KEY ("id"),
        CONSTRAINT "FK_availability_windows_wsp"
          FOREIGN KEY ("work_schedule_profile_id")
          REFERENCES "work_schedule_profiles" ("id")
          ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_availability_windows_wsp_day"
        ON "availability_windows" ("work_schedule_profile_id", "day_of_week")
    `);

    // planning_runs
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "planning_runs" (
        "id"                  uuid          NOT NULL DEFAULT gen_random_uuid(),
        "user_id"             uuid          NOT NULL,
        "rule_version"        varchar(50)   NOT NULL,
        "status"              varchar(50)   NOT NULL DEFAULT 'PENDING',
        "scheduled_slots"     jsonb,
        "life_area_deviations" jsonb,
        "conflict_count"      integer       NOT NULL DEFAULT 0,
        "failure_reason"      text,
        "completed_at"        TIMESTAMPTZ,
        "created_at"          TIMESTAMPTZ   NOT NULL DEFAULT now(),
        "updated_at"          TIMESTAMPTZ   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_planning_runs" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_planning_runs_user_id"
        ON "planning_runs" ("user_id")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_planning_runs_user_created"
        ON "planning_runs" ("user_id", "created_at")
    `);

    // task_schedule_blocks
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "task_schedule_blocks" (
        "id"              uuid         NOT NULL DEFAULT gen_random_uuid(),
        "task_id"         uuid         NOT NULL,
        "starts_at"       TIMESTAMPTZ  NOT NULL,
        "ends_at"         TIMESTAMPTZ  NOT NULL,
        "is_confirmed"    boolean      NOT NULL DEFAULT false,
        "planning_run_id" varchar(50),
        "created_at"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
        CONSTRAINT "PK_task_schedule_blocks" PRIMARY KEY ("id"),
        CONSTRAINT "FK_task_schedule_blocks_task"
          FOREIGN KEY ("task_id")
          REFERENCES "tasks" ("id")
          ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_task_schedule_blocks_task_starts"
        ON "task_schedule_blocks" ("task_id", "starts_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "task_schedule_blocks"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "planning_runs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "availability_windows"`);
  }
}
