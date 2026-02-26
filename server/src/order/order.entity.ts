import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Plan } from '../plan/plan.entity';

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'expired';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'char', length: 36 })
  userId: string;

  @Column({ name: 'plan_id', type: 'char', length: 36 })
  planId: string;

  @Column({ type: 'int' })
  amount: number;

  @Column({ length: 32, default: 'pending' })
  status: OrderStatus;

  @Column({ name: 'wechat_trade_no', length: 64, nullable: true })
  wechatTradeNo: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'paid_at', type: 'datetime', nullable: true })
  paidAt: Date | null;

  @Column({ name: 'expire_at', type: 'datetime', nullable: true })
  expireAt: Date | null;

  @ManyToOne(() => User, (u) => u.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Plan, (p) => p.orders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'plan_id' })
  plan: Plan;
}
