import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ChantRecord } from '../chant/chant-record.entity';
import { Order } from '../order/order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash: string;

  /** 会员到期时间，null 表示未开通或已过期 */
  @Column({ name: 'subscription_expire_at', type: 'datetime', nullable: true })
  subscriptionExpireAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ChantRecord, (r) => r.user)
  chantRecords: ChantRecord[];

  @OneToMany(() => Order, (o) => o.user)
  orders: Order[];
}
