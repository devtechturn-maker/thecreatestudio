import {
  ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject, input, signal, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { MotionService } from '../../core/services/motion.service';
import { PortfolioApi } from '../../core/api/portfolio.api';
import { PORTFOLIO_CATEGORIES, PortfolioCategory, Project } from '../../core/config/portfolio.data';

@Component({
  selector: 'app-portfolio',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, CtaSectionComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.scss',
})
export class PortfolioComponent implements OnDestroy {
  /** Bound from the `?project=slug` query param (withComponentInputBinding). */
  readonly project = input<string | undefined>();

  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  private readonly grid = viewChild<ElementRef<HTMLElement>>('grid');
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private lastFocus: HTMLElement | null = null;

  /** Every project comes from the admin panel, so the counts always match it. */
  private readonly all = signal<Project[]>([]);
  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly categories = computed<('All Projects' | PortfolioCategory)[]>(() => [
    'All Projects',
    ...PORTFOLIO_CATEGORIES.filter((c) => this.all().some((p) => p.categories.includes(c))), // hide empty filters
  ]);
  protected readonly filter = signal<'All Projects' | PortfolioCategory>('All Projects');
  protected readonly projects = computed(() =>
    this.filter() === 'All Projects' ? this.all() : this.all().filter((p) => p.categories.includes(this.filter() as PortfolioCategory)),
  );
  protected readonly count = (c: string) => (c === 'All Projects' ? this.all().length : this.all().filter((p) => p.categories.includes(c as PortfolioCategory)).length);
  /** Image shown full size over the project popup. */
  protected readonly zoom = signal<{ src: string; caption: string } | null>(null);
  protected readonly selected = computed<Project | undefined>(() => this.all().find((p) => p.slug === this.project()));

  constructor() {
    inject(PortfolioApi).projects().pipe(takeUntilDestroyed()).subscribe({
      next: (list) => {
        this.all.set(list);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });

    // Open/close the detail dialog whenever the query param changes.
    effect(() => {
      const d = this.dialog()?.nativeElement;
      if (!d) return;
      if (this.selected() && !d.open) {
        this.lastFocus = document.activeElement as HTMLElement;
        d.showModal();
      } else if (!this.selected() && d.open) {
        d.close();
      }
    });
  }

  setFilter(c: 'All Projects' | PortfolioCategory): void {
    if (c === this.filter()) return;
    this.filter.set(c);
    const grid = this.grid()?.nativeElement;
    if (!grid || this.motion.reduced) return;
    const { gsap } = this.motion;
    // Content updates immediately; the animation is purely decorative.
    setTimeout(() => {
      gsap.fromTo(grid.children, { autoAlpha: 0, y: 30 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out', clearProps: 'all' });
      this.motion.refresh();
    });
  }

  open(p: Project): void {
    this.router.navigate([], { queryParams: { project: p.slug }, queryParamsHandling: 'merge' });
  }

  close(): void {
    this.zoom.set(null);
    this.router.navigate([], { queryParams: { project: null }, queryParamsHandling: 'merge' });
    setTimeout(() => this.lastFocus?.focus());
  }

  /** Escape closes the enlarged image first, then the popup. */
  onCancel(e: Event): void {
    if (!this.zoom()) return;
    e.preventDefault(); // on keydown this also stops the browser closing the popup
    e.stopPropagation();
    this.zoom.set(null);
  }

  onBackdrop(e: MouseEvent): void {
    if (e.target === this.dialog()?.nativeElement) this.close();
  }

  ngOnDestroy(): void {
    if (this.grid()) this.motion.gsap.killTweensOf(this.grid()!.nativeElement.children);
  }
}
