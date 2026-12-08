import { Injectable, Module, Scope } from '@nestjs/common';
import { CoffesController } from './coffes.controller';
import { CoffesService } from './coffes.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coffee } from './entities/coffes.entity';
import { Flavor } from './entities/flavor.entity';
import { Event } from '../events/entities/event.entity.ts';
import { COFFEE_BRANDS } from './coffes.constats';
import { ConfigModule } from '@nestjs/config';
import coffeesConfig from './config/coffees.config';

class MockCoffesService {
    findAll() {
        return [];
    }
}

class ConfigService { }
class DevelopmentConfigService implements ConfigService { }
class ProductionConfigService implements ConfigService { }

@Injectable()
class CoffeBrandFactory {
    create() {
        return ['buddy', 'dutch', 'starbucks'];
    }
}


@Module({
    imports: [TypeOrmModule.forFeature([Coffee, Flavor, Event]), ConfigModule.forFeature(coffeesConfig)],
    controllers: [CoffesController],
    providers: [{
        provide: CoffesService,
        useClass: CoffesService,
        // useValue: new MockCoffesService() 
    },
        // {
        //     provide: COFFEE_BRANDS, //custom injection token
        //     useValue: ['buter', 'milk']
        // },
        CoffeBrandFactory,
    {
        provide: COFFEE_BRANDS,
        useFactory: (brandFactory: CoffeBrandFactory) => brandFactory.create(),
        inject: [CoffeBrandFactory],
        scope: Scope.TRANSIENT // create new instance every time we use it  not a singleton
    },
    {
        provide: ConfigService,
        useClass: process.env.NODE_ENV === 'development'
            ? DevelopmentConfigService
            : ProductionConfigService
    }

    ],
    exports: [CoffesService]//part of public api
})
export class CoffesModule { }
