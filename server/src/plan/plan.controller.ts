import { Controller, Get } from '@nestjs/common';
import { PlanService } from './plan.service';

@Controller('api/plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Get()
  async list() {
    const plans = await this.planService.findAll();
    return plans.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      durationDays: p.durationDays,
    }));
  }
}
