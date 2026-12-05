import { Injectable } from '@nestjs/common';

export interface RideRecord {
  id: number;
  userId: number;
  scooterId: number;
  scooterCode: string;
  minutesUsed: number;
  totalPrice: number;
  finishedAt: string;
}

@Injectable()
export class RidesService {
  private rides: RideRecord[] = [];
  private nextId = 1;

  addRide(data: Omit<RideRecord, 'id' | 'finishedAt'>): RideRecord {
    const ride: RideRecord = {
      id: this.nextId++,
      ...data,
      finishedAt: new Date().toISOString(),
    };
    this.rides.push(ride);
    return ride;
  }

  findByUser(userId: number): RideRecord[] {
    return this.rides.filter((r) => r.userId === userId);
  }
}