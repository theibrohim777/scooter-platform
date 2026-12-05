import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ScootersService } from './scooters.service';

@ApiTags('Scooters')
@Controller('api/scooters')
export class ScootersController {
  constructor(private readonly scootersService: ScootersService) {}

  @Get()
  @ApiQuery({ name: 'status', required: false, example: 'available' })
  @ApiQuery({ name: 'zone', required: false, example: 'Chorsu' })
  getAll(@Query('status') status?: string, @Query('zone') zone?: string) {
    return this.scootersService.findAll(status, zone);
  }

  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.scootersService.findOne(id);
  }

  @Post(':id/rent')
  @HttpCode(201)
  @ApiBearerAuth()
  @ApiBody({
    required: false,
    schema: {
      type: 'object',
      properties: {
        minutes: { type: 'number', example: 5 },
      },
    },
  })
  rent(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: { minutes?: number },
  ) {
    return this.scootersService.rentScooter(id, authHeader, body?.minutes);
  }

  @Post(':id/return')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiBody({
    required: false,
    schema: {
      type: 'object',
      properties: {
        minutes: { type: 'number', example: 5 },
      },
    },
  })
  returnScooter(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: { minutes?: number },
  ) {
    return this.scootersService.returnScooter(id, authHeader, body?.minutes);
  }
}