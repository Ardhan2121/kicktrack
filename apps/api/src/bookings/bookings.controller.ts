import { Body, Controller, Get, HttpCode, Param, Patch, Post } from "@nestjs/common";
import {
  bookingStatusTransitionSchema,
  createBookingSchema,
  type Booking,
  type BookingStatusTransition,
  type CreateBookingRequest,
} from "@repo/contracts/bookings";

import { ActiveUser } from "../common/decorators/active-user/active-user.decorator.js";
import type { JwtPayload } from "../common/types/jwt-payload.js";
import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { BookingsService } from "./bookings.service.js";
import { BookingsStatusService } from "./bookings-status.service.js";

@Controller("bookings")
@Roles("owner", "employee")
export class BookingsController {
  constructor(
    private readonly bookings: BookingsService,
    private readonly status: BookingsStatusService,
  ) {}

  @Get()
  list(): Promise<Booking[]> {
    return this.bookings.list();
  }

  @Get(":id")
  findById(@Param("id") id: string): Promise<Booking> {
    return this.bookings.findById(id);
  }

  @Post()
  @HttpCode(201)
  create(
    @Body(new ZodValidationPipe(createBookingSchema)) dto: CreateBookingRequest,
    @ActiveUser() user: JwtPayload,
  ): Promise<Booking> {
    return this.bookings.create(dto, user.sub, user.name);
  }

  @Patch(":id/status")
  changeStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(bookingStatusTransitionSchema))
    dto: BookingStatusTransition,
    @ActiveUser() user: JwtPayload,
  ): Promise<Booking> {
    return this.status.changeStatus(id, dto, user.sub, user.name);
  }
}
