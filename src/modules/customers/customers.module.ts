import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Customer, CustomerSchema } from '@jayeekpkg/mongodb-schemas';
import { CustomersService } from './customers.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Customer', schema: CustomerSchema }])],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}