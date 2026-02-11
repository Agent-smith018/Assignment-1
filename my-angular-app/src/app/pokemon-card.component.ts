import { Component, Input } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-pokemon-card',
  standalone: true,
  imports: [CommonModule, TitleCasePipe],
  template: `
    <div class="card" *ngIf="pokemon">
      <div class="card-header">
        <div class="id">#{{ pokemon.id }}</div>
        <h2 class="name">{{ pokemon.name | titlecase }}</h2>
      </div>
      <div class="media">
        <img
          [src]="pokemon.sprites?.front_default || pokemon.sprites?.other?.['official-artwork']?.front_default"
          [alt]="pokemon.name"
          loading="lazy"
        />
      </div>
      <div class="meta">
        <div class="types">
          <span class="type" *ngFor="let t of pokemon.types">{{ t.type.name }}</span>
        </div>
        <div class="measure">
          <div>Height: {{ pokemon.height }}</div>
          <div>Weight: {{ pokemon.weight }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .card {
        width: 320px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 12px;
        background: white;
        box-shadow: 0 6px 18px rgba(16, 24, 40, 0.06);
      }
      .card-header {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .id {
        color: #6b7280;
        font-weight: 600;
      }
      .name {
        margin: 0;
        font-size: 1.25rem;
      }
      .media {
        display: flex;
        justify-content: center;
        padding: 8px 0;
      }
      img {
        width: 180px;
        height: 180px;
        object-fit: contain;
      }
      .types {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .type {
        padding: 4px 8px;
        border-radius: 999px;
        background: #f3f4f6;
        font-size: 0.85rem;
      }
      .measure {
        display: flex;
        gap: 16px;
        margin-top: 8px;
        color: #374151;
      }
    `,
  ],
})
export class PokemonCardComponent {
  @Input({ required: false }) pokemon: any | null = null;
}
