import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';
import { Project } from '../../core/config/portfolio.data';

/** Compact project card, used on the home page and on Our Work. */
@Component({
  selector: 'app-project-card',
  imports: [RouterLink, NgTemplateOutlet, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (project().cardLink) {
      <a class="card-link" [href]="project().cardLink" target="_blank" rel="noopener noreferrer" [attr.aria-label]="project().title + ' (opens in a new tab)'">
        <ng-container *ngTemplateOutlet="body" />
      </a>
    } @else {
      <a class="card-link" routerLink="/work" [queryParams]="{ project: project().slug }">
        <ng-container *ngTemplateOutlet="body" />
      </a>
    }

    <ng-template #body>
      <div class="media" [class.is-logo]="project().logo && !project().cardPosts" [class.is-posts]="project().cardPosts">
        @for (src of project().cardPosts; track src) {
          <img [src]="src" alt="" loading="lazy" width="540" height="676" />
        } @empty {
          <img [src]="project().image" alt="" loading="lazy" width="800" height="600" />
        }
      </div>
      <h3>{{ project().title }} @if (project().cardLink) { <app-icon name="arrowUpRight" [size]="16" /> }</h3>
      @if (detailed()) { <p class="summary">{{ project().summary }}</p> }
      <p class="types">{{ project().categories.join(' · ') }}</p>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .card-link { display: block; }
    .media { aspect-ratio: 4 / 3; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius); background: var(--bg-2); transition: border-color .2s; }
    .media img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
    .media.is-logo { background: #fff; }
    .media.is-logo img { object-fit: contain; object-position: center; padding: 14%; }
    .media.is-posts { display: flex; align-items: center; gap: 3%; padding: 0 6%; }
    .media.is-posts img { flex: 1 1 0; width: 30%; min-width: 0; height: auto; border-radius: 4px; }
    h3 { margin-top: .9rem; font-size: 1.0625rem; font-weight: 600; line-height: 1.35; }
    h3 app-icon { display: inline-block; vertical-align: -2px; color: var(--text-2); }
    .summary { margin-top: .25rem; font-size: .9375rem; line-height: 1.5; color: var(--text-2); }
    .types { margin-top: .35rem; font-size: .8125rem; line-height: 1.45; color: var(--text-2); }
    .summary + .types { margin-top: .6rem; }
    @media (hover: hover) { .card-link:hover .media { border-color: var(--text-2); } .card-link:hover h3 { text-decoration: underline; text-underline-offset: 3px; } }
  `,
})
export class ProjectCardComponent {
  readonly project = input.required<Project>();
  /** Also show the short description. */
  readonly detailed = input(false);
}
