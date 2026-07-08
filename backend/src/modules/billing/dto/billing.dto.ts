import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PlanType } from '../../users/entities/user.entity';

export class CreateCheckoutDto {
  @ApiProperty({ enum: ['creator', 'pro', 'agency'] })
  @IsEnum(['creator', 'pro', 'agency'])
  @IsNotEmpty()
  plan: 'creator' | 'pro' | 'agency';
}

export class CreatePortalDto {}