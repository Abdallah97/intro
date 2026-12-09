import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExecptionFilter } from './common/filters/http-execption/http-execption.filter';
import { WrapResponseInterceptor } from './common/interceptors/wrap-response/wrap-response.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout/timeout.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
  });
  app.useGlobalPipes(new ValidationPipe({//limited as cannot inject the configuration in the pipe
    whitelist: true,//eliminate  the properties that are not in the DTO
    forbidNonWhitelisted: true,//throw an error if there are properties that are not in the DTO
    transform: true,//transform the parameters to the DTO type for example string to number
    transformOptions: {
      enableImplicitConversion: true //enable implicit conversion for query parameters
    }
  }
  ));
  app.useGlobalFilters(new HttpExecptionFilter()); //use the pipe in all the application
  app.useGlobalInterceptors(
    new WrapResponseInterceptor(),
    new TimeoutInterceptor(),
  );

  const options = new DocumentBuilder()
    .setTitle('Iluvcoffee')
    .setDescription('Coffee application')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
