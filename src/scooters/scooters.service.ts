import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { RidesService } from '../rides/rides.service';

export interface ActiveRental {
  userId: number;
  minutes: number;
  startedAt: string;
}

export interface Scooter {
  id: number;
  code: string;
  battery: number;
  zone: string;
  status: 'available' | 'rented' | 'maintenance';
  activeRental: ActiveRental | null;
}

@Injectable()
export class ScootersService {
  private readonly startFee = 1500;
  private readonly perMinuteFee = 1000;

  private scooters: Scooter[] = [
    { id: 1, code: 'SC-101', battery: 92, zone: 'Chorsu', status: 'available', activeRental: null },
    { id: 2, code: 'SC-102', battery: 64, zone: 'Sergeli', status: 'available', activeRental: null },
    { id: 3, code: 'SC-103', battery: 18, zone: 'Yunusobod', status: 'maintenance', activeRental: null },
  ];

  constructor(
    private readonly authService: AuthService,
    private readonly ridesService: RidesService,
  ) {}

  findAll(status?: string, zone?: string): Scooter[] {
    let result = this.scooters;

    if (status) {
      result = result.filter((s) => s.status === status);
    }
    if (zone) {
      result = result.filter((s) =>
        s.zone.toLowerCase().includes(zone.toLowerCase()),
      );
    }

    return result;
  }

  findOne(id: number): Scooter {
    const scooter = this.scooters.find((s) => s.id === id);
    if (!scooter) {
      throw new NotFoundException('Skuter topilmadi');
    }
    return scooter;
  }

  rentScooter(id: number, authHeader?: string, minutes = 10) {
    const user = this.authService.getUserByToken(authHeader);
    const scooter = this.findOne(id);

    if (scooter.status !== 'available') {
      throw new BadRequestException('Skuter hozir ijaraga berilmaydi');
    }

    const rentalMinutes = Number(minutes) > 0 ? Number(minutes) : 10;
    const estimatedPrice = this.startFee + rentalMinutes * this.perMinuteFee;

    if (user.balance < estimatedPrice) {
      throw new BadRequestException(
        `Balans yetarli emas. Taxminiy narx: ${estimatedPrice}, balansingiz: ${user.balance}`,
      );
    }

    scooter.status = 'rented';
    scooter.activeRental = {
      userId: user.id,
      minutes: rentalMinutes,
      startedAt: new Date().toISOString(),
    };

    return {
      message: 'Skuter ijaraga olindi',
      scooter,
    };
  }

  returnScooter(id: number, authHeader?: string, minutes?: number) {
    const user = this.authService.getUserByToken(authHeader);
    const scooter = this.findOne(id);

    if (scooter.status !== 'rented' || !scooter.activeRental) {
      throw new BadRequestException('Skuter hozir ijarada emas');
    }

    if (scooter.activeRental.userId !== user.id) {
      throw new BadRequestException('Bu skuterni boshqa foydalanuvchi olgan');
    }

    const rawMinutes = minutes ?? scooter.activeRental.minutes ?? 1;
    const minutesUsed = Number(rawMinutes) > 0 ? Number(rawMinutes) : 1;
    const totalPrice = this.startFee + minutesUsed * this.perMinuteFee;
    const remainingBalance = this.authService.deductBalance(user.id, totalPrice);

    scooter.status = 'available';
    scooter.battery = Math.max(0, scooter.battery - Math.ceil(minutesUsed / 2));
    scooter.activeRental = null;

    const ride = this.ridesService.addRide({
      userId: user.id,
      scooterId: scooter.id,
      scooterCode: scooter.code,
      minutesUsed,
      totalPrice,
    });

    return {
      message: 'Safar yakunlandi',
      minutesUsed,
      totalPrice,
      remainingBalance,
      ride,
      scooter,
    };
  }
}