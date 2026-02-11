import { Component, signal, OnInit } from '@angular/core';
import { PokemonService } from './pokemon.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { SearchComponent } from './search.component';
import { RandomComponent } from './random.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, SearchComponent, RandomComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('Pokedex');
  protected current = signal<'search' | 'random'>('search');
  constructor(private svc: PokemonService) {}

  ngOnInit(): void {
    // prefetch a few random Pokemon to warm the cache and improve perceived performance
    for (let i = 0; i < 3; i++) {
      const id = Math.floor(Math.random() * 898) + 1;
      this.svc.prefetch(id);
    }
  }

  setTab(tab: 'search' | 'random') {
    this.current.set(tab);
  }
}
