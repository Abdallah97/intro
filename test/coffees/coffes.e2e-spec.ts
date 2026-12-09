import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CoffesModule } from '../../src/coffees/coffes.module';
import { CreateCoffeeDto } from '../../src/coffees/dto/create-coffee.dto';
import { UpdateCoffeeDto } from '../../src/coffees/dto/update-coffee.dto';

describe('[Feature] Coffes - /coffes (e2e)', () => {
  const coffee: CreateCoffeeDto = {
    name: 'Shipwreck Roast',
    brand: 'Buddy Brew',
    flavors: ['chocolate', 'vanilla'],
  };

  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: '.env' }),
        CoffesModule,
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DATABASE_HOST ?? 'localhost',
          port: +(process.env.TEST_DATABASE_PORT ?? 5434),
          username: process.env.DATABASE_USER ?? 'postgres',
          password: process.env.DATABASE_PASSWORD ?? 'pass123',
          database: process.env.DATABASE_NAME ?? 'postgres',
          autoLoadEntities: true,
          synchronize: true,
        }),
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('Invalid payload [POST /coffes] returns 400 Bad Request', async () => {
    await request(app.getHttpServer())
      .post('/coffes')
      .send({ name: 'Incomplete Coffee', extraField: 'not-allowed' })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('Get all [GET /coffes]', async () => {
    const response = await request(app.getHttpServer())
      .get('/coffes')
      .expect(HttpStatus.OK);

    expect(Array.isArray(response.body)).toBe(true);
  });

  it('Create [POST /coffes], Get one [GET /coffes/:id], Update [PATCH /coffes/:id], Delete [DELETE /coffes/:id]', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/coffes')
      .send(coffee)
      .expect(HttpStatus.GONE);

    const createdId = createResponse.body.id;
    expect(createdId).toBeDefined();
    expect(createResponse.body.name).toBe(coffee.name);
    expect(createResponse.body.brand).toBe(coffee.brand);

    const getOneResponse = await request(app.getHttpServer())
      .get(`/coffes/${createdId}`)
      .expect(HttpStatus.OK);

    expect(getOneResponse.body.id).toBe(createdId);
    expect(getOneResponse.body.name).toBe(coffee.name);

    const updateCoffeeDto: UpdateCoffeeDto = {
      name: 'Shipwreck Roast Updated',
    };
    const updateResponse = await request(app.getHttpServer())
      .patch(`/coffes/${createdId}`)
      .send(updateCoffeeDto)
      .expect(HttpStatus.OK);

    expect(updateResponse.body.name).toBe(updateCoffeeDto.name);

    await request(app.getHttpServer())
      .delete(`/coffes/${createdId}`)
      .expect(HttpStatus.OK);

    await request(app.getHttpServer())
      .get(`/coffes/${createdId}`)
      .expect(HttpStatus.NOT_FOUND);
  });
});
