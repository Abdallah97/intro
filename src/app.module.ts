import { Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoffesModule } from './coffees/coffes.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoffeeRatingModule } from './coffee-rating/coffee-rating.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import appConfig from './app.config';
import { APP_PIPE } from '@nestjs/core';
import { CommonModule } from './common/common.module';

//usnig forRoot on configModule register module globally not only in coffe module
@Module({
  imports: [CoffesModule, ConfigModule.forRoot({
    envFilePath: '.env',
    load: [appConfig],
    validationSchema: Joi.object({
      DATABASE_HOST: Joi.string().required(),
      DATABASE_PORT: Joi.number().default(5433),
      DATABASE_USER: Joi.string().required(),
      DATABASE_PASSWORD: Joi.string().required(),
      DATABASE_NAME: Joi.string().required(),
      API_KEY: Joi.string().optional(),
    }),
  }), TypeOrmModule.forRootAsync({
    //forRootAsyc to access the config module as env vars not as object
    useFactory: () => ({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: +process.env.DATABASE_PORT!,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true, // if true the entities will be loaded automatically
      synchronize: true, // if true the database will be synchronized automatically
      // disable in production
    }),
  }), CoffeeRatingModule, DatabaseModule, CommonModule],
  controllers: [AppController],
  providers: [AppService
    //   , {
    //   provide: APP_PIPE,
    //   useClass: ValidationPipe,

    // }
  ],
})
export class AppModule { }
