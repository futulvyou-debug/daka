import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ChantRecord } from './chant-record.entity';
import { CreateChantDto } from './dto/create-chant.dto';

@Injectable()
export class ChantService {
  constructor(
    @InjectRepository(ChantRecord)
    private readonly chantRepo: Repository<ChantRecord>,
  ) {}

  async create(userId: string, dto: CreateChantDto): Promise<ChantRecord> {
    const record = this.chantRepo.create({
      userId,
      date: dto.date,
      scripture: dto.scripture,
      count: dto.count,
      note: dto.note ?? null,
    });
    return this.chantRepo.save(record);
  }

  async findByUserAndRange(
    userId: string,
    start: string,
    end: string,
  ): Promise<ChantRecord[]> {
    return this.chantRepo.find({
      where: {
        userId,
        date: Between(start, end),
      },
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  /** 统计：总遍数、总打卡天数、连续打卡天数、指定日期的今日遍数 */
  getStats(records: ChantRecord[], today: string) {
    const byDate = new Map<string, ChantRecord[]>();
    for (const r of records) {
      if (!byDate.has(r.date)) byDate.set(r.date, []);
      byDate.get(r.date)!.push(r);
    }
    let totalCount = 0;
    for (const r of records) totalCount += r.count;
    const days = Array.from(byDate.keys()).sort();
    const totalDays = days.length;

    let streak = 0;
    if (days.length > 0) {
      const daySet = new Set(days);
      let cursor = today;
      if (!daySet.has(today)) {
        const latest = days[days.length - 1];
        cursor = latest;
      }
      while (daySet.has(cursor)) {
        streak++;
        const d = new Date(cursor);
        d.setDate(d.getDate() - 1);
        cursor = d.toISOString().slice(0, 10);
      }
    }

    const todayCount = records
      .filter((r) => r.date === today)
      .reduce((sum, r) => sum + r.count, 0);

    return { totalCount, totalDays, streak, todayCount };
  }
}
