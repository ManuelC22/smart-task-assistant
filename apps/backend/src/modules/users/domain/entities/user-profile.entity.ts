export interface UserProfileProps {
  id: string;
  userId: string;
  fullName: string | null;
  timezone: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class UserProfile {
  readonly id: string;
  readonly userId: string;
  readonly fullName: string | null;
  readonly timezone: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: UserProfileProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.fullName = props.fullName;
    this.timezone = props.timezone;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: UserProfileProps): UserProfile {
    return new UserProfile(props);
  }
}
