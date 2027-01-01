import { Injectable } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Central place for GSAP setup and motion preferences. */
@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly gsap = gsap;
  readonly ScrollTrigger = ScrollTrigger;

  get reduced(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  refresh(): void {
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }
}
