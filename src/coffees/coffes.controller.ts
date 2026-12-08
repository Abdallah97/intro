import { Body, Controller, Delete, Get, HttpCode, Inject, HttpStatus, UsePipes, NotFoundException, Param, Patch, Post, Query, ValidationPipe } from '@nestjs/common';
import { CoffesService } from './coffes.service';
import { CreateCoffeeDto } from './dto/create-coffee.dto';
import { UpdateCoffeeDto } from './dto/update-coffee.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { REQUEST } from '@nestjs/core';
import { Public } from '../common/decorators/public.decorator';
import { ParseIntPipe } from '../common/pipes/parse-int/parse-int.pipe';

// @UsePipes(ValidationPipe) //uses validation pipe only for this controller
@Controller('coffes')
export class CoffesController {

    constructor(private readonly coffeeService: CoffesService,
        @Inject(REQUEST) private readonly request: Request //can inject request object in any layer //but will not work in serverless environment
    ) { }
    // @UsePipes(ValidationPipe)
    @Public()
    @Get()
    findAll(@Query() paginationQuery: PaginationQueryDto) {
        //avoid use response object to make sure all features works properly in nest becaseu nest does not handle this so you need to handle the response yourself
        // response.status(200).send('This action returns all coffee');
        //const { limit, offset } = paginationQuery;

        return this.coffeeService.findAll(paginationQuery);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: string) {
        // throw 'A ramdom error'
        //for random error nest provide exception filters using error layer we can use try catch block here instead
        const coffee = this.coffeeService.findOne(id);
        if (!coffee) {
            throw new NotFoundException(`Coffee ${id} not found`);
        }
        return coffee;
    }

    @Post()
    @HttpCode(HttpStatus.GONE)
    create(@Body() createCoffeeDto: CreateCoffeeDto) {
        return this.coffeeService.create(createCoffeeDto);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body(ValidationPipe) updateCoffeeDto: UpdateCoffeeDto) {
        return this.coffeeService.update(id, updateCoffeeDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.coffeeService.remove(id);
    }


}
