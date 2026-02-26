import { IsUUID } from 'class-validator';

export class CreateOrderDto {
  @IsUUID('4', { message: '请选择有效套餐' })
  planId: string;
}
