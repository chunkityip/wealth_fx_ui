import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { FxRate, FxRateUpdateRequest } from '../models/fx-rate.model';

@Injectable({ providedIn: 'root' })
export class FxRateService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/fx/rates';

  getRates(): Observable<FxRate[]> {
    return this.http.get<FxRate[]>(this.baseUrl);
  }

  getRate(baseCcy: string, quoteCcy: string): Observable<FxRate> {
    return this.http.get<FxRate>(this.pairUrl(baseCcy, quoteCcy));
  }

  overrideRate(baseCcy: string, quoteCcy: string, request: FxRateUpdateRequest): Observable<FxRate> {
    return this.http.put<FxRate>(this.pairUrl(baseCcy, quoteCcy), request);
  }

  private pairUrl(baseCcy: string, quoteCcy: string): string {
    return `${this.baseUrl}/${encodeURIComponent(baseCcy)}/${encodeURIComponent(quoteCcy)}`;
  }
}
