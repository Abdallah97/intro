import { Injectable } from '@nestjs/common';
import { CoffesService } from '../coffees/coffes.service';

@Injectable()
export class CoffeeRatingService {
    constructor(private readonly coffeeService: CoffesService) { }
}
