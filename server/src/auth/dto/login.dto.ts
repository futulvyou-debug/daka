import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: '请输入有效的邮箱' })
  email: string;

  @IsString()
  password: string;
}
