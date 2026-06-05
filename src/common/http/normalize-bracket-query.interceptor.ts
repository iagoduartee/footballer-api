import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { normalizeBracketQueryParams } from './normalize-bracket-query-params';

const BRACKET_QUERY_MAPPINGS = [['position[]', 'position']] as const;

@Injectable()
export class NormalizeBracketQueryInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<{ query?: Record<string, unknown> }>();
    if (request.query) {
      normalizeBracketQueryParams(request.query, BRACKET_QUERY_MAPPINGS);
    }
    return next.handle();
  }
}
