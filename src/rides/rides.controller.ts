import { Controller, Get, Headers } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../auth/auth.service';
import { RidesService } from './rides.service';

@ApiTags('Rides')
@ApiBearerAuth()
@Controller('api/rides')
export class RidesController {
  constructor(
    private readonly ridesService: RidesService,
    private readonly authService: AuthService,
  ) {}

  @Get('my')
  getMyRides(@Headers('authorization') authHeader?: string) {
    const user = this.authService.getUserByToken(authHeader);
    return this.ridesService.findByUser(user.id);
  }
}