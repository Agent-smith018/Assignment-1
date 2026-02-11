import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PokemonService } from './pokemon.service';
import { PokemonCardComponent } from './pokemon-card.component';
import { Subject, Subscription, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, PokemonCardComponent],
  template: `
    <div class="box">
      <div class="controls">
        <input
          placeholder="Search by name or id"
          [(ngModel)]="query"
          (keyup.enter)="onSearch()"
        />
        <button (click)="onSearch()">Search</button>
      </div>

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
      .controls {
        display: flex;
        gap: 8px;
      }
      input {
        padding: 8px;
        border-radius: 6px;
        border: 1px solid #d1d5db;
        min-width: 180px;
      }
      button {
        padding: 8px 12px;
        border-radius: 6px;
        border: none;
        background: #2563eb;
        color: white;
      }
      .error {
        color: #dc2626;
      }
    `,
  ],
})
export class SearchComponent implements OnDestroy {
  query = '';
  isLoading = false;
  error: string | null = null;
  pokemon: any = null;

  private search$ = new Subject<string>();
  private sub = new Subscription();

  constructor(private svc: PokemonService) {
    // debounce input, cancel previous requests with switchMap
    this.sub.add(
      this.search$
        .pipe(
          filter((q) => q != null),
          debounceTime(300),
          distinctUntilChanged(),
          tap(() => {
            this.isLoading = true;
            this.error = null;
            this.pokemon = null;
          }),
          switchMap((q) =>
            this.svc.getPokemon(q).pipe(
              catchError(() => of({ __error: true }))
            )
          )
        )
        .subscribe((res) => {
          this.isLoading = false;
          if (res && res.__error) {
            this.error = 'Pokemon not found';
            this.pokemon = null;
          } else {
            this.pokemon = res;
            this.error = null;
          }
        })
    );
  }

  onSearch() {
    if (!this.query?.trim()) {
      this.error = 'Please enter a name or id';
      this.pokemon = null;
      return;
    }
    // push into the subject; the pipeline handles loading and cancellation
    this.search$.next(this.query.toLowerCase().trim());
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
