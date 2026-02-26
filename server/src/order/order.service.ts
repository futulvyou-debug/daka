import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { PlanService } from '../plan/plan.service';
import { UserService } from '../user/user.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly planService: PlanService,
    private readonly userService: UserService,
  ) {}

  async create(userId: string, planId: string): Promise<Order> {
    const plan = await this.planService.findById(planId);
    if (!plan) throw new BadRequestException('套餐不存在');
    const order = this.orderRepo.create({
      userId,
      planId: plan.id,
      amount: plan.price,
      status: 'pending' as OrderStatus,
    });
    return this.orderRepo.save(order);
  }

  async findByUser(userId: string): Promise<Order[]> {
    return this.orderRepo.find({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
  }

  async markPaid(
    orderId: string,
    wechatTradeNo: string,
  ): Promise<void> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['plan', 'user'],
    });
    if (!order || order.status !== 'pending') return;
    const paidAt = new Date();
    const expireAt = new Date(paidAt);
    expireAt.setDate(expireAt.getDate() + order.plan.durationDays);
    await this.orderRepo.update(orderId, {
      status: 'paid',
      wechatTradeNo,
      paidAt,
      expireAt,
    });
    const user = order.user;
    const base = user.subscriptionExpireAt && new Date(user.subscriptionExpireAt) > paidAt
      ? new Date(user.subscriptionExpireAt)
      : paidAt;
    const newExpire = new Date(base);
    newExpire.setDate(newExpire.getDate() + order.plan.durationDays);
    await this.userService.updateSubscriptionExpire(user.id, newExpire);
  }
}
