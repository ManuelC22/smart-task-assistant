export interface UserProps {
  id: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
  emailVerified: boolean;
  passwordResetTokenHash: string | null;
  passwordResetTokenExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class User {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly isActive: boolean;
  readonly emailVerified: boolean;
  readonly passwordResetTokenHash: string | null;
  readonly passwordResetTokenExpiresAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.isActive = props.isActive;
    this.emailVerified = props.emailVerified;
    this.passwordResetTokenHash = props.passwordResetTokenHash;
    this.passwordResetTokenExpiresAt = props.passwordResetTokenExpiresAt;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.deletedAt = props.deletedAt;
  }

  static create(props: UserProps): User {
    return new User(props);
  }

  hasValidPasswordResetToken(token: string, now: Date): boolean {
    if (!this.passwordResetTokenHash || !this.passwordResetTokenExpiresAt) {
      return false;
    }
    return this.passwordResetTokenExpiresAt > now;
  }
}
