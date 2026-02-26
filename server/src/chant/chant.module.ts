import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChantRecord } from './chant-record.entity';
import { ChantService } from './chant.service';
import { ChantController } from './chant.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ChantRecord])],
  providers: [ChantService],
  controllers: [ChantController],
  exports: [ChantService],
})
export class ChantModule {}
