import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, ObjectLiteral, Repository } from 'typeorm';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';
import { CoffesService } from './coffes.service';
import { Coffee } from './entities/coffes.entity';
import { Flavor } from './entities/flavor.entity';
import { COFFEE_BRANDS } from './coffes.constats';
import coffeesConfig from './config/coffees.config';

type MockRepository<T extends ObjectLiteral = any> = Partial<
  Record<keyof Repository<T>, Mock>
>;

const createMockRepository = <
  T extends ObjectLiteral = any,
>(): MockRepository<T> => ({
  find: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  preload: vi.fn(),
  remove: vi.fn(),
});



describe('CoffesService', () => {
  let service: CoffesService;
  let coffeeRepository: MockRepository<Coffee>;
  let flavorRepository: MockRepository<Flavor>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoffesService,
        { provide: DataSource, useValue: {} },
        {
          provide: getRepositoryToken(Coffee),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(Flavor),
          useValue: createMockRepository(),
        },
        { provide: COFFEE_BRANDS, useValue: [] },
        { provide: coffeesConfig.KEY, useValue: { foo: 'bar' } },
      ],
    }).compile();

    service = await module.resolve<CoffesService>(CoffesService);
    coffeeRepository = module.get<MockRepository<Coffee>>(
      getRepositoryToken(Coffee),
    );
    flavorRepository = module.get<MockRepository<Flavor>>(
      getRepositoryToken(Flavor),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(coffeeRepository).toBeDefined();
    expect(flavorRepository).toBeDefined();
  });

  describe('findOne', () => {
    describe('when coffee with ID exists', () => {
      it('should return the coffee object', async () => {
        const coffeeId = '1';
        const expectedCoffee = {};

        coffeeRepository.findOne!.mockReturnValue(expectedCoffee);
        const coffee = await service.findOne(coffeeId);

        expect(coffee).toEqual(expectedCoffee);
      });
    });

    describe('otherwise', () => {
      it('should throw the "NotFoundException"', async () => {
        const coffeeId = '1';
        coffeeRepository.findOne!.mockReturnValue(undefined);

        await expect(service.findOne(coffeeId)).rejects.toThrow(
          new NotFoundException(`Coffee ${coffeeId} not found`),
        );
      });
    });
  });
});
