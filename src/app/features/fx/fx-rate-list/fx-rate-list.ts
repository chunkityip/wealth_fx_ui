import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';

import { toErrorMessage } from '../../../shared/api-error';
import { FxRate } from '../models/fx-rate.model';
import { FxRateService } from '../services/fx-rate.service';

const CURRENCY_PATTERN = /^[A-Za-z]{3}$/;
/** Up to 11 integer digits and 8 decimals, matching NUMBER(19, 8). */
const RATE_PATTERN = /^\d{1,11}(\.\d{1,8})?$/;

@Component({
  selector: 'app-fx-rate-list',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatTableModule,
  ],
  templateUrl: './fx-rate-list.html',
  styleUrl: './fx-rate-list.css',
})
export class FxRateList implements OnInit {
  private readonly fxRateService = inject(FxRateService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly displayedColumns = ['pair', 'rate', 'asOf'] as const;
  protected readonly rates = signal<FxRate[]>([]);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    baseCcy: ['', [Validators.required, Validators.pattern(CURRENCY_PATTERN)]],
    quoteCcy: ['', [Validators.required, Validators.pattern(CURRENCY_PATTERN)]],
    rate: ['', [Validators.required, Validators.pattern(RATE_PATTERN)]],
  });

  ngOnInit(): void {
    this.loadRates();
  }

  protected loadRates(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.fxRateService
      .getRates()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (rates) => this.rates.set(rates),
        error: (error: unknown) => this.loadError.set(toErrorMessage(error)),
      });
  }

  protected saveOverride(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { baseCcy, quoteCcy, rate } = this.form.getRawValue();
    this.saving.set(true);

    this.fxRateService
      .overrideRate(baseCcy.toUpperCase(), quoteCcy.toUpperCase(), { rate })
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (saved) => {
          this.snackBar.open(`${saved.baseCcy}/${saved.quoteCcy} saved at ${saved.rate}`, 'Close', {
            duration: 3000,
          });
          this.form.reset();
          this.loadRates();
        },
        error: (error: unknown) => {
          this.snackBar.open(toErrorMessage(error), 'Close', { duration: 6000 });
        },
      });
  }
}
