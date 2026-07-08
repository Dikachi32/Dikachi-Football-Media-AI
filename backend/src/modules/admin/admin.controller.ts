import {
  Controller, Get, Patch, Delete, Param, Query,
  Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { AdminService } from './admin.service';
import { UpdateUserAdminDto, AdminListQueryDto } from './dto/admin.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('health')
  health() {
    return { success: true, message: 'Admin module operational' };
  }

  @Get('overview')
  @ApiOperation({ summary: 'Platform-wide statistics' })
  async getOverview() {
    const data = await this.adminService.getOverview();
    return { success: true, data };
  }

  @Get('users')
  @ApiOperation({ summary: 'List all platform users' })
  async listUsers(@Query() query: AdminListQueryDto) {
    const result = await this.adminService.listUsers(query);
    return { success: true, data: result.data, total: result.total };
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get a user with subscription and usage detail' })
  async getUserDetail(@Param('id') id: string) {
    const data = await this.adminService.getUserDetail(id);
    return { success: true, data };
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Update a user (role, plan, credits, status)' })
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserAdminDto) {
    const data = await this.adminService.updateUser(id, dto);
    return { success: true, data };
  }

  @Patch('users/:id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a user account' })
  async deactivateUser(@Param('id') id: string) {
    await this.adminService.deactivateUser(id);
    return { success: true, message: 'User deactivated' };
  }

  @Patch('users/:id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate a user account' })
  async reactivateUser(@Param('id') id: string) {
    await this.adminService.reactivateUser(id);
    return { success: true, message: 'User reactivated' };
  }

  @Get('assets')
  @ApiOperation({ summary: 'List recently generated assets across all users' })
  async listAssets(@Query('limit') limit?: number) {
    const data = await this.adminService.listRecentAssets(limit);
    return { success: true, data };
  }

  @Delete('assets/:id')
  @ApiOperation({ summary: 'Remove a generated asset (moderation)' })
  async deleteAsset(@Param('id') id: string) {
    await this.adminService.deleteAsset(id);
    return { success: true, message: 'Asset removed' };
  }
}