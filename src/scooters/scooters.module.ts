import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { RidesModule } from '../rides/rides.module';
import { ScootersController } from './scooters.controller';
import { ScootersService } from './scooters.service';

@Module({
  imports: [AuthModule, RidesModule],
  controllers: [ScootersController],
  providers: [ScootersService],
})
export class ScootersModule {}