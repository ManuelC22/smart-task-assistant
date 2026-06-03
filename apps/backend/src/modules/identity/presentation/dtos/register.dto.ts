import { IsEmail, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Match } from '../../../../shared/validation/match.decorator';

export class RegisterDto {
  /**
   * Frontend sends `name`; legacy/admin clients may send `fullName`.
   * The controller resolves precedence: name > fullName.
   */
  @ApiPropertyOptional({ example: 'Demo User' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional({ example: 'Demo User', deprecated: true })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  fullName?: string;

  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 10, maxLength: 72 })
  @IsString()
  @MinLength(10)
  @MaxLength(72)
  password!: string;

  @ApiPropertyOptional({ minLength: 10, maxLength: 72 })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(72)
  @Match('password', { message: 'confirmPassword must match password' })
  confirmPassword?: string;
}

export class RegisterResponseDto {
  @ApiProperty()
  userId!: string;

  @ApiProperty()
  email!: string;
}
