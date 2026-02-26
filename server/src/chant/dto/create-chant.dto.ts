import { IsString, IsInt, Min, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateChantDto {
  @IsDateString(undefined, { message: '日期格式应为 YYYY-MM-DD' })
  date: string;

  @IsString()
  @MaxLength(128)
  scripture: string;

  @IsInt()
  @Min(1, { message: '遍数至少为 1' })
  count: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  note?: string;
}
