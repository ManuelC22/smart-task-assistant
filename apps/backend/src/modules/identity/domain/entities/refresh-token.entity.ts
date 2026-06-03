export interface RefreshTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  revoked: boolean;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  createdAt: Date;
}

export class RefreshToken {
  readonly id: string;
  readonly userId: string;
  readonly tokenHash: string;
  readonly revoked: boolean;
  readonly ipAddress: string | null;
  readonly userAgent: string | null;
  readonly expiresAt: Date;
  readonly createdAt: Date;

  private constructor(props: RefreshTokenProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.tokenHash = props.tokenHash;
    this.revoked = props.revoked;
    this.ipAddress = props.ipAddress;
    this.userAgent = props.userAgent;
    this.expiresAt = props.expiresAt;
    this.createdAt = props.createdAt;
  }

  static create(props: RefreshTokenProps): RefreshToken {
    return new RefreshToken(props);
  }

  isValid(now: Date): boolean {
    return !this.revoked && this.expiresAt > now;
  }
}
