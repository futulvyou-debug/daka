import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ChantService } from './chant.service';
import { CreateChantDto } from './dto/create-chant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/user.entity';

@Controller('api/chants')
@UseGuards(JwtAuthGuard)
export class ChantController {
  constructor(private readonly chantService: ChantService) {}

  @Get()
  async list(
    @CurrentUser() user: User,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const startDate = start ?? today;
    const endDate = end ?? today;
    const records = await this.chantService.findByUserAndRange(
      user.id,
      startDate,
      endDate,
    );
    const stats = this.chantService.getStats(records, today);
    return {
      records: records.map((r) => ({
        id: r.id,
        date: r.date,
        scripture: r.scripture,
        count: r.count,
        note: r.note,
        createdAt: r.createdAt,
      })),
      stats,
    };
  }

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() dto: CreateChantDto,
  ) {
    const record = await this.chantService.create(user.id, dto);
    return {
      id: record.id,
      date: record.date,
      scripture: record.scripture,
      count: record.count,
      note: record.note,
      createdAt: record.createdAt,
    };
  }
}
