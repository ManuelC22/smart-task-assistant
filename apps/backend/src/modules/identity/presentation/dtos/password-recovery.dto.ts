import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestPasswordRecoveryDto {
  @ApiProperty()
  @IsEmail()
  email!: string;
}

export class ConfirmPasswordRecoveryDto {
  @ApiProperty()
  @IsString()
  token!: string;

  @ApiProperty({ minLength: 10, maxLength: 72 })
  @IsString()
  @MinLength(10)
  @MaxLength(72)
  newPassword!: string;
}
