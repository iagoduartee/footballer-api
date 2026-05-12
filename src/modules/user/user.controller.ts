import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PublicUserDto } from './dto/public-user.dto';
import { UserService } from './user.service';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async createUser(@Body() body: CreateUserDto): Promise<PublicUserDto> {
    return this.userService.createUser(body);
  }

  @Get(':id')
  async findUserById(@Param('id', ParseUUIDPipe) id: string): Promise<PublicUserDto> {
    return this.userService.findUserById(id);
  }
}