import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserLink, UserLinkSchema } from '@jayeekpkg/mongodb-schemas';
import { UserLinksService } from './user-links.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'UserLink', schema: UserLinkSchema }])],
  providers: [UserLinksService],
  exports: [UserLinksService],
})
export class UsersModule {}                                                  