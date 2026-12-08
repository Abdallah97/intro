import { Module } from '@nestjs/common';
import { CoffeeRatingService } from './coffee-rating.service';
import { CoffesModule } from '../coffees/coffes.module';
import { DatabaseModule } from '../database/database.module';


@Module({
  imports: [CoffesModule, DatabaseModule.register({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'password',
    database: 'coffees',
  })],
  providers: [CoffeeRatingService]
})
export class CoffeeRatingModule { }
