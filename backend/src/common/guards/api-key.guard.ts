import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const apiKey = this.config.get<string>('app.apiKey');
    if (!apiKey) return true;

    const request = context.switchToHttp().getRequest<Request>();
    if (request.method === 'GET' || request.method === 'OPTIONS' || request.method === 'HEAD') return true;

    if (request.header('x-api-key') !== apiKey) {
      throw new UnauthorizedException('Неверный или отсутствующий API-ключ');
    }
    return true;
  }
}
