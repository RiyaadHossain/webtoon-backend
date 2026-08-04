import { RedisService } from '@/services/redis/redis.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(private readonly redis: RedisService) {}

  async getUsers() {
    await this.redis.set('users', { name: 'John Doe', age: 30 }, 3600);

    const value = await this.redis.get('users');
    console.log('Retrieved value from Redis:', value);

    return 'This action returns all users';
  }
}
