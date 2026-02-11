import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService } from './pokemon.service';
import { PokemonCardComponent } from './pokemon-card.component';
import { Subject, Subscription, of } from 'rxjs';
import { switchMap, tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-random',
  standalone: true,
  imports: [CommonModule, PokemonCardComponent],
  template: `
    <div class="box">
      <button (click)="loadRandom()">Load Random Pokémon</button>

      <div class="status">
        <div *ngIf="isLoading">Loading...</div>
        <div *ngIf="error" class="error">{{ error }}</div>
      </div>

      <app-pokemon-card [pokemon]="pokemon"></app-pokemon-card>
    </div>
  `,
  styles: [
    `
      .box {
        display: flex;
        flex-direction: column;
        gap: 12px;
        align-items: start;
      }
      button {
        padding: 8px 12px;
        border-radius: 6px;
        border: none;
        background: #059669;
        color: white;
      }
      .error {
        color: #dc2626;
      }
    `,
  ],
})
export class RandomComponent implements OnDestroy {
  isLoading = false;
  error: string | null = null;
  pokemon: any = null;

  private trigger$ = new Subject<number>();
  private sub = new Subscription();

  constructor(private svc: PokemonService) {
    this.sub.add(
      this.trigger$
        .pipe(
          tap(() => {
            this.isLoading = true;
            this.error = null;
            this.pokemon = null;
          }),
          switchMap((id) =>
            this.svc.getPokemon(id).pipe(catchError(() => of({ __error: true })))
          )
        )
        .subscribe((res) => {
          this.isLoading = false;
          if (res && res.__error) {
            this.error = 'Failed to load Pokémon';
            this.pokemon = null;
          } else {
            this.pokemon = res;
            // prefetch another random pokemon to keep the cache warm for subsequent clicks
            const nextId = Math.floor(Math.random() * 898) + 1;
            this.svc.prefetch(nextId);
          }
        })
    );
  }

  loadRandom() {
    const id = Math.floor(Math.random() * 898) + 1; // 1..898

    // if we have a cached value, show it immediately to improve perceived performance
    const cached = this.svc.getCached(id);
    if (cached) {
      this.pokemon = cached;
      this.error = null;
      this.isLoading = false;
      // still trigger a background fetch to ensure cache freshness (it will be cached again)
      this.trigger$.next(id);
      return;
    }

    this.trigger$.next(id);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
