import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from './plan.entity';

@Injectable()
export class PlanService implements OnModuleInit {
  constructor(
    @InjectRepository(Plan)
    private readonly planRepo: Repository<Plan>,
  ) {}

  async onModuleInit() {
    const count = await this.planRepo.count();
    if (count === 0) {
      await this.planRepo.save([
        { name: '包月', price: 1800, durationDays: 30 },
        { name: '包年', price: 16800, durationDays: 365 },
      ]);
    }
  }

  async findAll(): Promise<Plan[]> {
    return this.planRepo.find({ order: { durationDays: 'ASC' } });
  }

  async findById(id: string): Promise<Plan | null> {
    return this.planRepo.findOne({ where: { id } });
  }
}
