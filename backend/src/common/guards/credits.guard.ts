import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersService } from '../../modules/users/users.service';
import { CREDIT_COSTS } from '../../modules/credits/credits.service';

export const REQUIRES_CREDITS = 'requiresCredits';
export const RequiresCredits = (assetType: string) =>
  SetMetadata(REQUIRES_CREDITS, assetType);

@Injectable()
export class CreditsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const assetType = this.reflector.getAllAndOverride<string>(REQUIRES_CREDITS, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!assetType) return true;

    const request = context.switchToHttp().getRequest<{
      user: { id: string };
    }>();
    const userId = request.user.id;
    const cost = CREDIT_COSTS[assetType];

    if (!cost) return true;

    const user = await this.usersService.findById(userId);
    if (user.credits < cost) {
      throw new BadRequestException(
        `Insufficient credits. This action requires ${cost} credits. You have ${user.credits}.`
      );
    }

    return true;
  }
}