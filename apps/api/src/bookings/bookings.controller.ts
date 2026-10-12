import { Body, Controller, Get, HttpCode, Param, Post } from "@nestjs/common";
import {
  createBookingSchema,
  type Booking,
  type CreateBookingRequest,
} from "@repo/contracts/bookings";

import { ActiveUser } from "../common/decorators/active-user/active-user.decorator.js";
import type { JwtPayload } from "../auth/auth-jwt.strategy.js";
import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { BookingsService } from "./bookings.service.js";

@Controller("bookings")
@Roles("owner", "employee")
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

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
    return this.bookings.create(dto, user.sub);
  }
}
