import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuração de segurança com Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
        scriptSrc: ["'self'", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "https://nestjs.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  // Configuração de validação global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: process.env.NODE_ENV === 'production',
    }),
  );

  // O ThrottlerGuard é configurado automaticamente pelo ThrottlerModule

  const config = new DocumentBuilder()
    .setTitle('API de Empacotamento')
    .setDescription(
      'API para otimização de empacotamento de produtos em caixas de papelão. ' +
      'Recebe pedidos com produtos e suas dimensões, retornando a melhor forma de empacotá-los ' +
      'utilizando as caixas disponíveis (Caixa 1: 30x40x80, Caixa 2: 50x50x40, Caixa 3: 50x80x60).',
    )
    .setVersion('1.0')
    .addTag('Empacotamento', 'Endpoints para empacotamento de produtos')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'API de Empacotamento - Documentação',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
    ],
    customCssUrl: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
    ],
  });

  // Configuração de CORS mais restritiva
  app.enableCors({
    origin: process.env.NODE_ENV === 'production' 
      ? ['https://yourdomain.com'] // Substitua pelo seu domínio
      : true, // Em desenvolvimento, permite qualquer origem
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  });

  const port = process.env.PORT ?? 8080
  await app.listen(port);
  
  console.log(`🚀 Aplicação rodando em: http://localhost:${port}`);
  console.log(`📚 Documentação Swagger disponível em: http://localhost:${port}/api`);
}
bootstrap();
