import { CallHandler, ExecutionContext, Injectable, NestInterceptor, StreamableFile } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((result: unknown) => {
        if (result instanceof StreamableFile) return result;
        const paged = result as { data?: unknown; meta?: unknown } | null;
        if (paged && typeof paged === 'object' && Array.isArray(paged.data) && paged.meta) return paged;
        return { data: result ?? null };
      }),
    );
  }
}
