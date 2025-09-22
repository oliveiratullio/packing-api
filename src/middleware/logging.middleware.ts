import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('User-Agent') || '';
    const startTime = Date.now();

    // Log da requisição
    this.logger.log(`${method} ${originalUrl} - ${ip} - ${userAgent}`);

    // Intercepta a resposta para logar o status
    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length');
      const duration = Date.now() - startTime;

      this.logger.log(
        `${method} ${originalUrl} ${statusCode} ${contentLength} - ${duration}ms - ${ip}`,
      );

      // Log de alerta para requisições suspeitas
      if (statusCode >= 400) {
        this.logger.warn(
          `Suspicious request: ${method} ${originalUrl} ${statusCode} - ${ip} - ${userAgent}`,
        );
      }
    });

    next();
  }
}
