import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiError } from '../../core/api/api.models';
import { WebsiteProjectsComponent } from './website-projects.component';
import { AdminPortfolioApi, PortfolioClient, PortfolioData, PortfolioItem, prepareImage } from '../../core/api/portfolio.api';

type Draft = { file: File; preview: string; caption: string };
type Composer = { clientId: string | null; kind: 'POST' | 'CAROUSEL' | 'DESIGN' };

/** Admin: clients, posts, carousels and one-time designs (Portfolio page), plus websites and apps (Our Work page). */
@Component({
  selector: 'app-portfolio-admin',
  imports: [FormsModule, RouterLink, NgTemplateOutlet, WebsiteProjectsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="adm-head">
      <div>
        <h1 class="h2">Portfolio</h1>
        <p class="muted">Posts, carousels and designs added here appear on the website's <a routerLink="/portfolio" target="_blank">Portfolio page</a> straight away.</p>
      </div>
      <button type="button" class="btn btn--primary btn--sm" (click)="openClientForm()">Add client</button>
    </div>

    @if (error()) { <p class="adm-alert" role="alert">{{ error() }}</p> }
    @if (notice()) { <p class="adm-note" role="status">{{ notice() }}</p> }

    @if (clientForm(); as f) {
      <form class="adm-card form" (ngSubmit)="saveClient()">
        <h2 class="h4">{{ f.id ? 'Edit client' : 'New client' }}</h2>
        <div class="row">
          <label class="field">Client name * <input class="input" name="name" [(ngModel)]="f.name" required maxlength="120" placeholder="e.g. Sanket Arch" /></label>
          <label class="field">Instagram handle <input class="input" name="handle" [(ngModel)]="f.handle" maxlength="120" placeholder="@sanket.arch" /></label>
        </div>
        <label class="field">Instagram link <input class="input" name="ig" [(ngModel)]="f.instagramUrl" maxlength="300" placeholder="https://www.instagram.com/…" /></label>
        @if (!f.id) {
          <label class="field">Logo (optional) <input class="input" type="file" name="logo" accept="image/jpeg,image/png,image/webp" (change)="pickLogo($event)" /></label>
        }
        <div class="btn-row">
          <button class="btn btn--primary btn--sm" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save client' }}</button>
          <button type="button" class="btn btn--ghost btn--sm" (click)="clientForm.set(null)">Cancel</button>
        </div>
      </form>
    }

    @if (data(); as d) {
      <section class="section-block" aria-labelledby="clients-title">
        <h2 id="clients-title" class="h3">Clients <span class="count">{{ d.clients.length }}</span></h2>
        @for (c of d.clients; track c.id) {
          <article class="adm-card client">
            <header class="client__head">
              @if (c.logo) { <img class="client__logo" [src]="c.logo" [alt]="c.name + ' logo'" /> } @else { <span class="client__logo client__logo--empty">{{ c.name[0] }}</span> }
              <div class="client__name">
                <h3 class="h4">{{ c.name }}</h3>
                <p class="muted small">{{ c.handle || 'No handle' }} @if (c.instagramUrl) { · <a [href]="c.instagramUrl" target="_blank" rel="noopener">Instagram</a> }</p>
              </div>
              <div class="actions">
                <button type="button" class="btn btn--primary btn--sm" (click)="openComposer(c.id, 'POST')">Add post</button>
                <button type="button" class="btn btn--primary btn--sm" (click)="openComposer(c.id, 'CAROUSEL')">Add carousel</button>
                <button type="button" class="btn btn--ghost btn--sm" (click)="editClient(c)">Edit</button>
                <label class="btn btn--ghost btn--sm file-btn">Change logo<input type="file" accept="image/jpeg,image/png,image/webp" (change)="changeLogo(c, $event)" /></label>
                <button type="button" class="link danger" (click)="deleteClient(c)">Delete client</button>
              </div>
            </header>

            @if (composer()?.clientId === c.id) { <ng-container *ngTemplateOutlet="composerTpl" /> }

            @if (!c.posts.length && !c.carousels.length) { <p class="muted small empty">No posts yet. Use “Add post” or “Add carousel”.</p> }
            <ul class="items">
              @for (it of c.posts.concat(c.carousels); track it.id) {
                <li class="item">
                  <div class="item__media">
                    @if (it.images.length) { <img [src]="it.images[0].src" [alt]="it.images[0].caption" loading="lazy" /> } @else { <span class="item__missing">No image</span> }
                    <span class="badge">{{ it.kind === 'CAROUSEL' ? it.images.length + ' slides' : 'Post' }}</span>
                  </div>
                  <p class="item__title">{{ it.title }}</p>
                  @if (it.kind === 'CAROUSEL' && it.images.length > 1) {
                    <div class="slides">
                      @for (s of it.images; track s.id; let i = $index) {
                        <span class="slide"><img [src]="s.src" [alt]="s.caption" loading="lazy" /><button type="button" [attr.aria-label]="'Remove slide ' + (i + 1)" (click)="deleteImage(s.id)">×</button></span>
                      }
                    </div>
                  }
                  <button type="button" class="link danger" (click)="deleteItem(it)">Delete {{ it.kind === 'CAROUSEL' ? 'carousel' : 'post' }}</button>
                </li>
              }
            </ul>
          </article>
        } @empty {
          <p class="adm-card muted">No clients yet. Use “Add client” to start.</p>
        }
      </section>

      <section class="section-block" aria-labelledby="designs-title">
        <div class="section-head">
          <h2 id="designs-title" class="h3">One-time designs <span class="count">{{ d.designs.length }}</span></h2>
          <button type="button" class="btn btn--primary btn--sm" (click)="openComposer(null, 'DESIGN')">Add design</button>
        </div>
        @if (composer()?.kind === 'DESIGN') { <ng-container *ngTemplateOutlet="composerTpl" /> }
        <ul class="items adm-card">
          @for (it of d.designs; track it.id) {
            <li class="item">
              <div class="item__media" [class.is-logo]="it.showWhole">
                @if (it.images.length) { <img [src]="it.images[0].src" [alt]="it.title" loading="lazy" /> } @else { <span class="item__missing">No image</span> }
                @if (it.wide) { <span class="badge">Wide</span> }
              </div>
              <p class="item__title"><b>{{ it.designClient }}</b> · {{ it.designType }}</p>
              <button type="button" class="link danger" (click)="deleteItem(it)">Delete design</button>
            </li>
          } @empty {
            <li class="muted small">No designs yet.</li>
          }
        </ul>
      </section>
    } @else if (!error()) {
      <p class="muted">Loading…</p>
    }

    <app-website-projects />

    <ng-template #composerTpl>
      @if (composer(); as k) {
        <form class="composer" (ngSubmit)="publish()">
          <h4>{{ k.kind === 'POST' ? 'New post' : k.kind === 'CAROUSEL' ? 'New carousel' : 'New one-time design' }}</h4>
          @if (k.kind === 'DESIGN') {
            <div class="row">
              <label class="field">Brand name * <input class="input" name="dc" [(ngModel)]="designClient" required maxlength="120" placeholder="e.g. Chaitrak" /></label>
              <label class="field">Design type * <input class="input" name="dt" [(ngModel)]="designType" required maxlength="120" placeholder="e.g. Logo design" /></label>
            </div>
            <div class="checks">
              <label><input type="checkbox" name="sw" [(ngModel)]="showWhole" /> It's a logo (show the whole image on white)</label>
              <label><input type="checkbox" name="wd" [(ngModel)]="wide" /> Wide banner (full row)</label>
            </div>
          } @else {
            <label class="field">{{ k.kind === 'POST' ? 'Caption *' : 'Carousel title *' }}
              <input class="input" name="title" [(ngModel)]="title" required maxlength="200" [placeholder]="k.kind === 'POST' ? 'e.g. Concept to reality' : 'e.g. Room series'" />
            </label>
          }
          <label class="field">{{ k.kind === 'CAROUSEL' ? 'Photos * (choose several, in order)' : 'Photo *' }}
            <input class="input" type="file" name="files" accept="image/jpeg,image/png,image/webp" [multiple]="k.kind === 'CAROUSEL'" (change)="pickFiles($event)" />
          </label>
          @if (drafts().length) {
            <ul class="drafts">
              @for (dr of drafts(); track dr.preview; let i = $index) {
                <li>
                  <img [src]="dr.preview" [alt]="'Slide ' + (i + 1)" />
                  @if (k.kind === 'CAROUSEL') {
                    <input class="input" [(ngModel)]="dr.caption" [ngModelOptions]="{ standalone: true }" [attr.aria-label]="'Slide ' + (i + 1) + ' caption'" maxlength="300" [placeholder]="'Slide ' + (i + 1) + ' caption (optional)'" />
                    <div class="drafts__move">
                      <button type="button" [disabled]="i === 0" (click)="move(i, -1)" aria-label="Move earlier">←</button>
                      <button type="button" [disabled]="i === drafts().length - 1" (click)="move(i, 1)" aria-label="Move later">→</button>
                      <button type="button" (click)="removeDraft(i)" aria-label="Remove">×</button>
                    </div>
                  }
                </li>
              }
            </ul>
          }
          @if (progress()) { <p class="adm-note small" role="status">{{ progress() }}</p> }
          <div class="btn-row">
            <button class="btn btn--primary btn--sm" [disabled]="busy()">{{ busy() ? 'Uploading…' : 'Publish' }}</button>
            <button type="button" class="btn btn--ghost btn--sm" [disabled]="busy()" (click)="closeComposer()">Cancel</button>
          </div>
        </form>
      }
    </ng-template>
  `,
  styles: `
    .form, .composer { display: grid; gap: 1rem; margin-bottom: 1.5rem; }
    .composer { padding: 1.1rem; margin: 1rem 0; border: 1px dashed var(--line-strong); border-radius: 16px; background: var(--bg); }
    .composer h4 { font-family: var(--f-display); font-size: 1.1rem; }
    .row { display: grid; gap: 1rem; }
    @media (min-width: 700px) { .row { grid-template-columns: 1fr 1fr; } }
    .field { display: grid; gap: .4rem; font-family: var(--f-alt); font-weight: 600; font-size: .85rem; }
    .checks { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; font-size: .9rem; }
    .checks input { accent-color: var(--yellow); margin-right: .35rem; }
    .section-block { margin-top: 2.5rem; display: grid; gap: 1rem; }
    .section-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .count { display: inline-grid; place-items: center; min-width: 26px; height: 26px; padding: 0 .4rem; margin-left: .4rem; border-radius: 99px; background: var(--yellow); color: var(--ink); font-size: .8rem; vertical-align: middle; }
    .client { display: grid; gap: 1rem; }
    .client__head { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
    .client__logo { width: 56px; height: 56px; padding: 6px; border-radius: 14px; background: #fff; object-fit: contain; flex: none; }
    .client__logo--empty { display: grid; place-items: center; color: var(--ink); font-weight: 800; font-size: 1.4rem; }
    .client__name { flex: 1; min-width: 10rem; }
    .small { font-size: .85rem; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
    .file-btn { position: relative; overflow: hidden; cursor: pointer; }
    .file-btn input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .link { font-family: var(--f-alt); font-weight: 700; font-size: .85rem; color: var(--yellow); }
    .danger { color: #fca5a5; }
    .empty { padding: .5rem 0; }
    .items { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); }
    .item { display: grid; gap: .45rem; align-content: start; }
    .item__media { position: relative; aspect-ratio: 4 / 5; overflow: hidden; border-radius: 12px; border: 1px solid var(--line); background: var(--bg); }
    .item__media img { width: 100%; height: 100%; object-fit: cover; }
    .item__media.is-logo { background: #fff; } .item__media.is-logo img { object-fit: contain; padding: 8%; }
    .item__missing { display: grid; place-items: center; height: 100%; color: var(--text-2); font-size: .85rem; }
    .badge { position: absolute; top: .4rem; right: .4rem; padding: .15rem .5rem; border-radius: 99px; background: rgba(6,45,52,.85); font-size: .72rem; font-weight: 700; }
    .item__title { font-size: .85rem; line-height: 1.35; }
    .slides { display: flex; flex-wrap: wrap; gap: .3rem; }
    .slide { position: relative; width: 38px; height: 38px; }
    .slide img { width: 100%; height: 100%; object-fit: cover; border-radius: 6px; }
    .slide button { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; border-radius: 50%; background: #b91c1c; color: #fff; font-size: .75rem; line-height: 1; }
    .drafts { display: grid; gap: .75rem; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    .drafts li { display: grid; gap: .4rem; }
    .drafts img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 10px; }
    .drafts .input { padding: .5rem .6rem; font-size: .8rem; }
    .drafts__move { display: flex; gap: .3rem; }
    .drafts__move button { flex: 1; padding: .3rem; border-radius: 8px; border: 1px solid var(--line-strong); }
    .drafts__move button:disabled { opacity: .35; }
  `,
})
export class PortfolioAdminComponent {
  private readonly api = inject(AdminPortfolioApi);

  protected readonly data = signal<PortfolioData | null>(null);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly busy = signal(false);
  protected readonly progress = signal('');

  protected readonly clientForm = signal<{ id: string | null; name: string; handle: string; instagramUrl: string } | null>(null);
  private logoFile: File | null = null;

  protected readonly composer = signal<Composer | null>(null);
  protected readonly drafts = signal<Draft[]>([]);
  protected title = '';
  protected designClient = '';
  protected designType = '';
  protected showWhole = false;
  protected wide = false;

  constructor() {
    this.load();
  }

  private load(): void {
    this.api.all().subscribe({ next: (d) => this.data.set(d), error: (e) => this.error.set(apiError(e)) });
  }

  private done(message: string): void {
    this.error.set('');
    this.notice.set(message);
    this.load();
  }

  // ------------------------------------------------------------------ clients

  protected openClientForm(): void {
    this.logoFile = null;
    this.clientForm.set({ id: null, name: '', handle: '', instagramUrl: '' });
  }

  protected editClient(c: PortfolioClient): void {
    this.clientForm.set({ id: c.id, name: c.name, handle: c.handle ?? '', instagramUrl: c.instagramUrl ?? '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected pickLogo(e: Event): void {
    this.logoFile = (e.target as HTMLInputElement).files?.[0] ?? null;
  }

  protected async saveClient(): Promise<void> {
    const f = this.clientForm();
    if (!f || !f.name.trim()) return this.error.set('Please enter the client name.');
    this.busy.set(true);
    try {
      const body = { name: f.name.trim(), handle: f.handle.trim(), instagramUrl: cleanInstagram(f.instagramUrl) };
      let id = f.id;
      if (id) await firstValueFrom(this.api.updateClient(id, body));
      else id = (await firstValueFrom(this.api.createClient(body))).id;
      if (!f.id && this.logoFile) {
        const img = await prepareImage(this.logoFile, 600);
        await firstValueFrom(this.api.setLogo(id, img.blob, img.name));
      }
      this.clientForm.set(null);
      this.done(f.id ? 'Client updated.' : 'Client added. Now add posts or carousels for them.');
    } catch (e) {
      this.error.set(errorText(e));
    } finally {
      this.busy.set(false);
    }
  }

  protected async changeLogo(c: PortfolioClient, e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const img = await prepareImage(file, 600);
      await firstValueFrom(this.api.setLogo(c.id, img.blob, img.name));
      this.done(`Logo updated for ${c.name}.`);
    } catch (err) {
      this.error.set(errorText(err));
    }
  }

  protected deleteClient(c: PortfolioClient): void {
    const n = c.posts.length + c.carousels.length;
    if (!confirm(`Delete ${c.name}${n ? ` and its ${n} post(s)/carousel(s)` : ''}? This cannot be undone.`)) return;
    this.api.deleteClient(c.id).subscribe({ next: () => this.done(`${c.name} deleted.`), error: (e) => this.error.set(apiError(e)) });
  }

  // ------------------------------------------------------------------ posts, carousels, designs

  protected openComposer(clientId: string | null, kind: Composer['kind']): void {
    this.closeComposer();
    this.composer.set({ clientId, kind });
  }

  protected closeComposer(): void {
    this.drafts().forEach((d) => URL.revokeObjectURL(d.preview));
    this.drafts.set([]);
    this.composer.set(null);
    this.title = this.designClient = this.designType = '';
    this.showWhole = this.wide = false;
    this.progress.set('');
  }

  protected pickFiles(e: Event): void {
    const input = e.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    const many = this.composer()?.kind === 'CAROUSEL';
    const next = files.map((file) => ({ file, preview: URL.createObjectURL(file), caption: '' }));
    if (many) this.drafts.update((d) => [...d, ...next].slice(0, 20));
    else {
      this.drafts().forEach((d) => URL.revokeObjectURL(d.preview));
      this.drafts.set(next.slice(0, 1));
    }
  }

  protected move(i: number, by: number): void {
    this.drafts.update((d) => {
      const copy = [...d];
      [copy[i], copy[i + by]] = [copy[i + by], copy[i]];
      return copy;
    });
  }

  protected removeDraft(i: number): void {
    this.drafts.update((d) => {
      URL.revokeObjectURL(d[i].preview);
      return d.filter((_, j) => j !== i);
    });
  }

  protected async publish(): Promise<void> {
    const k = this.composer();
    const drafts = this.drafts();
    if (!k) return;
    const isDesign = k.kind === 'DESIGN';
    const title = isDesign ? `${this.designClient.trim()}: ${this.designType.trim()}` : this.title.trim();
    if (isDesign ? !this.designClient.trim() || !this.designType.trim() : !title) return this.error.set('Please fill in the required fields.');
    if (!drafts.length) return this.error.set('Please choose a photo.');
    if (k.kind === 'CAROUSEL' && drafts.length < 2) return this.error.set('A carousel needs at least 2 photos.');

    this.busy.set(true);
    this.error.set('');
    let itemId: string | null = null;
    try {
      itemId = (await firstValueFrom(this.api.createItem({
        kind: k.kind, clientId: k.clientId, title,
        designClient: this.designClient.trim(), designType: this.designType.trim(), showWhole: this.showWhole, wide: this.wide,
      }))).id;
      for (let i = 0; i < drafts.length; i++) {
        this.progress.set(`Uploading photo ${i + 1} of ${drafts.length}…`);
        const img = await prepareImage(drafts[i].file, this.wide ? 1600 : 1080);
        const caption = drafts[i].caption.trim() || (k.kind === 'CAROUSEL' ? `${title}: slide ${i + 1}` : title);
        await firstValueFrom(this.api.addImage(itemId, img.blob, img.name, caption));
      }
      this.closeComposer();
      this.done(k.kind === 'POST' ? 'Post published.' : k.kind === 'CAROUSEL' ? 'Carousel published.' : 'Design published.');
    } catch (e) {
      this.progress.set('');
      this.error.set(errorText(e) + (itemId ? ' Some photos may not have uploaded. Delete the new item and try again.' : ''));
      this.load();
    } finally {
      this.busy.set(false);
    }
  }

  protected deleteItem(it: PortfolioItem): void {
    const what = it.kind === 'CAROUSEL' ? 'carousel' : it.kind === 'POST' ? 'post' : 'design';
    if (!confirm(`Delete this ${what} (“${it.title}”)? This cannot be undone.`)) return;
    this.api.deleteItem(it.id).subscribe({ next: () => this.done(`The ${what} was deleted.`), error: (e) => this.error.set(apiError(e)) });
  }

  protected deleteImage(id: string): void {
    if (!confirm('Remove this slide from the carousel?')) return;
    this.api.deleteImage(id).subscribe({ next: () => this.done('Slide removed.'), error: (e) => this.error.set(apiError(e)) });
  }
}

/** Removes Instagram's tracking code (?igsh=…) from a pasted link. */
function cleanInstagram(url: string): string {
  const u = url.trim();
  return u ? u.replace(/\?.*$/, '') : '';
}

function errorText(e: unknown): string {
  return e instanceof Error && !(e as { status?: number }).status ? e.message : apiError(e);
}
