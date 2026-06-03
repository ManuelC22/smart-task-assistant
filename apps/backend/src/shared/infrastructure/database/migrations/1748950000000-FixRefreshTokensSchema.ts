import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Aligns the refresh_tokens table with the RefreshTokenOrmEntity definition:
 *   - Renames is_revoked -> revoked
 *   - Extends token_hash length from 255 to 512
 *   - Adds ip_address and user_agent columns
 */
export class FixRefreshTokensSchema1748950000000 implements MigrationInterface {
  name = 'FixRefreshTokensSchema1748950000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Rename is_revoked to revoked to match the ORM entity column name
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" RENAME COLUMN "is_revoked" TO "revoked"`,
    );

    // Extend token_hash to 512 to match the ORM entity (length: 512)
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ALTER COLUMN "token_hash" TYPE varchar(512)`,
    );

    // Add ip_address column (nullable varchar 45 to hold IPv6)
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "ip_address" varchar(45) NULL`,
    );

    // Add user_agent column (nullable text)
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "user_agent" text NULL`,
    );

    // Remove the outdated unique index on token_hash if it uses the old column definition
    // and recreate it so it stays consistent (TypeORM will manage this via entity decorators)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_refresh_tokens_token_hash"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "UQ_refresh_tokens_token_hash" ON "refresh_tokens" ("token_hash")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_refresh_tokens_token_hash"`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" DROP COLUMN IF EXISTS "user_agent"`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" DROP COLUMN IF EXISTS "ip_address"`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ALTER COLUMN "token_hash" TYPE varchar(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" RENAME COLUMN "revoked" TO "is_revoked"`,
    );
  }
}
