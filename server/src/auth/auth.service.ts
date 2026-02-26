import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string): Promise<{ user: Pick<User, 'id' | 'email'>; access_token: string }> {
    const existing = await this.userService.findByEmail(email);
    if (existing) {
      throw new ConflictException('该邮箱已被注册');
    }
    const user = await this.userService.create(email, password);
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return {
      user: { id: user.id, email: user.email },
      access_token: token,
    };
  }

  async login(email: string, password: string): Promise<{ user: Pick<User, 'id' | 'email'>; access_token: string }> {
    const user = await this.userService.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('邮箱或密码错误');
    }
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return {
      user: { id: user.id, email: user.email },
      access_token: token,
    };
  }

  async validateUserById(userId: string): Promise<User | null> {
    return this.userService.findById(userId);
  }
}
