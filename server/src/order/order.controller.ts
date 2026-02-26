import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/user.entity';

@Controller('api/orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() dto: CreateOrderDto,
  ) {
    const order = await this.orderService.create(user.id, dto.planId);
    return {
      id: order.id,
      planId: order.planId,
      amount: order.amount,
      status: order.status,
      createdAt: order.createdAt,
    };
  }

  @Get()
  async list(@CurrentUser() user: User) {
    const orders = await this.orderService.findByUser(user.id);
    return orders.map((o) => ({
      id: o.id,
      planId: o.planId,
      planName: o.plan?.name,
      amount: o.amount,
      status: o.status,
      paidAt: o.paidAt,
      expireAt: o.expireAt,
      createdAt: o.createdAt,
    }));
  }
}
