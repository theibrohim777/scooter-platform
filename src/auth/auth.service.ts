import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

export interface ScooterUser {
  id: number;
  phone: string;
  password: string;
  fullName: string;
  balance: number;
  token: string;
}

@Injectable()
export class AuthService {
  private users: ScooterUser[] = [];
  private nextId = 1;

  register(phone: string, password: string, fullName = 'Foydalanuvchi') {
    if (!phone || !password) {
      throw new BadRequestException('Telefon raqam va parol majburiy');
    }

    const exists = this.users.find((u) => u.phone === phone);
    if (exists) {
      throw new BadRequestException('Bu telefon raqam allaqachon ro‘yxatdan o‘tgan');
    }

    const token = Buffer.from(`${phone}:${Date.now()}`).toString('base64');
    const user: ScooterUser = {
      id: this.nextId++,
      phone,
      password,
      fullName,
      balance: 50000,
      token,
    };

    this.users.push(user);

    return {
      message: 'Ro‘yxatdan o‘tildi',
      token: user.token,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        balance: user.balance,
      },
    };
  }

  login(phone: string, password: string) {
    if (!phone || !password) {
      throw new BadRequestException('Telefon raqam va parol majburiy');
    }

    const user = this.users.find(
      (u) => u.phone === phone && u.password === password,
    );

    if (!user) {
      throw new UnauthorizedException('Telefon raqam yoki parol noto‘g‘ri');
    }

    return {
      message: 'Tizimga kirildi',
      token: user.token,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        balance: user.balance,
      },
    };
  }

  getUserByToken(authHeader?: string): ScooterUser {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token yuborilmadi');
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const user = this.users.find((u) => u.token === token);

    if (!user) {
      throw new UnauthorizedException('Token yaroqsiz');
    }

    return user;
  }

  deductBalance(userId: number, amount: number): number {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }
    if (user.balance < amount) {
      throw new BadRequestException(
        `Balans yetarli emas. Kerak: ${amount}, mavjud: ${user.balance}`,
      );
    }

    user.balance -= amount;
    return user.balance;
  }
}