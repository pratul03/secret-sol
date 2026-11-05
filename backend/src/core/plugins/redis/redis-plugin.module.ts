import { Global, Module } from '@nestjs/common';
import { RedisPluginService } from './redis-plugin.service';

@Global()
@Module({
  providers: [RedisPluginService],
  exports: [RedisPluginService],
})
export class RedisPluginModule {}
