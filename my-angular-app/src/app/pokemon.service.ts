import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private base = 'https://pokeapi.co/api/v2';
  // simple in-memory cache to avoid repeated network round-trips
  private cache = new Map<string | number, any>();

  constructor(private http: HttpClient) {}

  getPokemon(identifier: string | number): Observable<any> {
    const key = String(identifier).toLowerCase();
    if (this.cache.has(key)) {
      return of(this.cache.get(key));
    }

    return this.http.get<any>(`${this.base}/pokemon/${identifier}`).pipe(
      tap((res) => this.cache.set(key, res))
    );
  }

  // optional: expose a method to prewarm cache
  prefetch(identifier: string | number) {
    this.getPokemon(identifier).subscribe({ next: () => {}, error: () => {} });
  }

  // synchronous cache accessor — returns cached value or null
  getCached(identifier: string | number): any | null {
    const key = String(identifier).toLowerCase();
    return this.cache.has(key) ? this.cache.get(key) : null;
  }
}
