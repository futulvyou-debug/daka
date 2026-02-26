import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';
import { Order } from '../order/order.entity';

@Entity('plans')
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 64 })
  name: string;

  /** 价格，单位：分 */
  @Column({ type: 'int' })
  price: number;

  @Column({ name: 'duration_days', type: 'int' })
  durationDays: number;

  @OneToMany(() => Order, (o) => o.plan)
  orders: Order[];
}
