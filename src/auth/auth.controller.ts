import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(201)
  @ApiBody({
    schema: {
      type: 'object',
      required: ['phone', 'password'],
      properties: {
        phone: { type: 'string', example: '+998901234567' },
        password: { type: 'string', example: '123456' },
        fullName: { type: 'string', example: 'Ibrohim Xusanov' },
      },
    },
  })
  register(
    @Body() body: { phone?: string; password?: string; fullName?: string },
  ) {
    return this.authService.register(
      body?.phone ?? '',
      body?.password ?? '',
      body?.fullName,
    );
  }

  @Post('login')
  @HttpCode(200)
  @ApiBody({
    schema: {
      type: 'object',
      required: ['phone', 'password'],
      properties: {
        phone: { type: 'string', example: '+998901234567' },
        password: { type: 'string', example: '123456' },
      },
    },
  })
  login(@Body() body: { phone?: string; password?: string }) {
    return this.authService.login(body?.phone ?? '', body?.password ?? '');
  }

  @Get('me')
  @ApiBearerAuth()
  getProfile(@Headers('authorization') authHeader?: string) {
    const user = this.authService.getUserByToken(authHeader);
    return {
      id: user.id,
      phone: user.phone,
      fullName: user.fullName,
      balance: user.balance,
    };
  }
}