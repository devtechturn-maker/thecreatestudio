import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { apiError } from '../../core/api/api.models';
import { AdminPortfolioApi, WebsiteProject, WebsiteProjectRequest, prepareImage } from '../../core/api/portfolio.api';
import { PortfolioCategory } from '../../core/config/portfolio.data';

type Form = WebsiteProjectRequest & { id: string | null; image: string | null; hasCardImages: boolean };

const CATEGORIES: { value: PortfolioCategory; label: string }[] = [
  { value: 'Website Development', label: 'Website' },
  { value: 'Mobile Applications', label: 'Mobile app' },
  { value: 'UI/UX Design', label: 'UI/UX design' },
  { value: 'Digital Marketing', label: 'Digital marketing' },
  { value: 'Social Media Creatives', label: 'Social media creatives' },
  { value: 'Branding', label: 'Branding' },
];

/** Admin: add, edit and delete every project shown on the Our Work page. */
@Component({
  selector: 'app-website-projects',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="block" aria-labelledby="websites-title">
      <div class="head">
        <div>
          <h2 id="websites-title" class="h3">Our Work projects <span class="count">{{ projects()?.length ?? 0 }}</span></h2>
          <p class="muted small">Shown on the <a routerLink="/work" target="_blank">Our Work page</a>, in this order. Changes appear straight away.</p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" [disabled]="busy()" (click)="openForm()">Add project</button>
      </div>

      @if (error() && !form()) { <p class="adm-alert" role="alert">{{ error() }}</p> }
      @if (notice()) { <p class="adm-note" role="status">{{ notice() }}</p> }

      @if (form(); as f) {
        <form id="website-form" class="adm-card form" (ngSubmit)="save()">
          <h3 class="h4">{{ f.id ? 'Edit ' + (f.name || 'project') : 'New project' }}</h3>
          <label class="field">Project name * <input class="input" name="name" [(ngModel)]="f.name" required maxlength="120" placeholder="e.g. ShootZone Photography" /></label>
          <fieldset class="types">
            <legend>Type * <span class="hint">(tick every one that fits)</span></legend>
            @for (c of categories; track c.value) {
              <label class="check"><input type="checkbox" [checked]="f.categories.includes(c.value)" (change)="toggleType(c.value)" /> {{ c.label }}</label>
            }
          </fieldset>
          <label class="field">Website link <input class="input" name="url" inputmode="url" [(ngModel)]="f.websiteUrl" maxlength="290" placeholder="https://example.com" /></label>
          <label class="field">Short description * <input class="input" name="summary" [(ngModel)]="f.summary" required maxlength="200" placeholder="e.g. Portfolio website for a wedding photography studio in Ahmedabad." /></label>
          <label class="field">Technologies <input class="input" name="tech" [(ngModel)]="f.technologies" maxlength="300" placeholder="Separate with commas, e.g. Angular, Node.js" /></label>
          <label class="field">More details
            <textarea class="input" name="details" rows="4" [(ngModel)]="f.details" maxlength="2000"></textarea>
            <span class="hint">Optional. Shown in the details popup.</span>
          </label>
          <label class="field">Screenshot {{ f.image ? '(choose a file to replace it)' : '*' }}
            <input class="input" type="file" name="image" accept="image/jpeg,image/png,image/webp" (change)="pick($event)" />
            <span class="hint">A wide screenshot of the home page looks best. JPG, PNG or WebP.{{ f.hasCardImages ? ' This project shows Instagram posts on its card; a new image replaces them.' : '' }}</span>
          </label>
          @if (preview() || f.image) { <img class="preview" [src]="preview() || f.image" alt="Screenshot preview" /> }
          <label class="check"><input type="checkbox" name="logo" [(ngModel)]="f.showWhole" /> The image is a logo (show it whole on white)</label>
          <label class="check"><input type="checkbox" name="open" [(ngModel)]="f.openWebsite" /> Clicking the project opens its website link (untick to open a details popup)</label>
          <label class="check"><input type="checkbox" name="featured" [(ngModel)]="f.featured" /> Also show on the home page (the first 4 are shown, besides those with their own section)</label>
          @if (error()) { <p class="adm-alert" role="alert">{{ error() }}</p> }
          <div class="btn-row">
            <button class="btn btn--primary btn--sm" [disabled]="busy()">{{ busy() ? 'Saving…' : f.id ? 'Save changes' : 'Publish' }}</button>
            <button type="button" class="btn btn--ghost btn--sm" [disabled]="busy()" (click)="closeForm()">Cancel</button>
          </div>
        </form>
      }

      @if (projects(); as list) {
        <ul class="items adm-card">
          @for (p of list; track p.id) {
            <li class="item">
              <div class="item__media" [class.is-logo]="p.showWhole">
                @if (p.image) { <img [src]="p.image" [alt]="p.name + ' screenshot'" loading="lazy" /> } @else { <span class="item__missing">No screenshot, hidden from visitors</span> }
              </div>
              <p class="item__title"><b>{{ p.name }}</b> · {{ labels(p.categories) }}{{ p.featured ? ' · Home page' : '' }}</p>
              @if (p.websiteUrl) { <a class="small url" [href]="p.websiteUrl" target="_blank" rel="noopener noreferrer">{{ p.websiteUrl }}</a> }
              <div class="actions">
                <button type="button" class="link" [disabled]="busy()" (click)="edit(p)" [attr.aria-label]="'Edit ' + p.name">Edit</button>
                <button type="button" class="link danger" [disabled]="busy()" (click)="remove(p)" [attr.aria-label]="'Delete ' + p.name">Delete</button>
              </div>
            </li>
          } @empty {
            <li class="muted small">No projects yet. Use “Add project” to start.</li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .block { margin-top: 2.5rem; display: grid; gap: 1rem; }
    .head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .head > div { flex: 1 1 18rem; }
    .count { display: inline-grid; place-items: center; min-width: 26px; height: 26px; padding: 0 .4rem; margin-left: .4rem; border-radius: 99px; background: var(--yellow); color: var(--ink); font-size: .8rem; vertical-align: middle; }
    .small { font-size: .85rem; }
    .form { display: grid; gap: 1rem; scroll-margin-top: 6rem; }
    .types { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; margin: 0; padding: 0; border: 0; }
    .types legend { margin-bottom: .5rem; font-family: var(--f-alt); font-weight: 600; font-size: .85rem; }
    .field { display: grid; gap: .4rem; align-content: start; font-family: var(--f-alt); font-weight: 600; font-size: .85rem; }
    .field textarea { resize: vertical; }
    .hint { font-weight: 400; color: var(--text-2); }
    .check { font-size: .9rem; }
    .check input { accent-color: var(--yellow); margin-right: .35rem; }
    .preview { width: min(100%, 360px); aspect-ratio: 4 / 3; object-fit: cover; object-position: top; border-radius: 12px; border: 1px solid var(--line); }
    .items { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); }
    .item { display: grid; gap: .45rem; align-content: start; min-width: 0; }
    .item__media { aspect-ratio: 4 / 3; overflow: hidden; border-radius: 12px; border: 1px solid var(--line); background: var(--bg); }
    .item__media img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
    .item__media.is-logo { background: #fff; } .item__media.is-logo img { object-fit: contain; padding: 8%; }
    .item__missing { display: grid; place-items: center; height: 100%; padding: 1rem; text-align: center; color: var(--text-2); font-size: .85rem; }
    .item__title { font-size: .9rem; line-height: 1.35; }
    .url { overflow-wrap: anywhere; }
    .actions { display: flex; gap: 1rem; }
    .link { font-family: var(--f-alt); font-weight: 700; font-size: .85rem; color: var(--yellow); }
    .danger { color: #fca5a5; }
  `,
})
export class WebsiteProjectsComponent implements OnDestroy {
  private readonly api = inject(AdminPortfolioApi);

  protected readonly categories = CATEGORIES;
  protected readonly projects = signal<WebsiteProject[] | null>(null);
  protected readonly form = signal<Form | null>(null);
  protected readonly preview = signal('');
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly busy = signal(false);
  private file: File | null = null;

  constructor() {
    this.load();
  }

  ngOnDestroy(): void {
    this.clearFile();
  }

  protected labels(list: PortfolioCategory[]): string {
    return list.map((c) => CATEGORIES.find((x) => x.value === c)?.label ?? c).join(', ');
  }

  protected toggleType(c: PortfolioCategory): void {
    const f = this.form();
    if (!f) return;
    f.categories = CATEGORIES.map((x) => x.value).filter((v) => (v === c ? !f.categories.includes(v) : f.categories.includes(v)));
  }

  protected openForm(): void {
    this.show({ id: null, image: null, hasCardImages: false, name: '', categories: ['Website Development'], websiteUrl: '', summary: '', details: '', technologies: '', featured: false, showWhole: false, openWebsite: true });
  }

  protected edit(p: WebsiteProject): void {
    this.show({
      id: p.id, image: p.image, name: p.name, categories: p.categories, websiteUrl: p.websiteUrl ?? '',
      summary: p.summary, details: p.details ?? '', technologies: p.technologies.join(', '), featured: p.featured,
      showWhole: p.showWhole, openWebsite: p.openWebsite, hasCardImages: p.cardImages.length > 0,
    });
  }

  protected closeForm(): void {
    this.clearFile();
    this.error.set('');
    this.form.set(null);
  }

  protected pick(e: Event): void {
    this.clearFile();
    this.file = (e.target as HTMLInputElement).files?.[0] ?? null;
    if (this.file) this.preview.set(URL.createObjectURL(this.file));
  }

  protected async save(): Promise<void> {
    const f = this.form();
    if (!f || this.busy()) return;
    this.notice.set('');
    if (!f.name.trim() || !f.summary.trim()) return this.error.set('Please enter the project name and a short description.');
    if (!f.categories.length) return this.error.set('Please tick at least one type.');
    if (!f.image && !this.file) return this.error.set('Please choose a screenshot.');
    const websiteUrl = withProtocol(f.websiteUrl);
    if (websiteUrl && !isWebLink(websiteUrl)) return this.error.set('Please check the website link, e.g. https://example.com');

    this.busy.set(true);
    this.error.set('');
    const isNew = !f.id;
    try {
      // Checked and shrunk first, so a bad image never leaves a half-saved project.
      const img = this.file ? await prepareImage(this.file, 1600) : null;
      const body: WebsiteProjectRequest = {
        name: f.name.trim(), categories: f.categories, websiteUrl, summary: f.summary.trim(),
        details: f.details.trim(), technologies: f.technologies.trim(), featured: f.featured,
        showWhole: f.showWhole, openWebsite: f.openWebsite,
      };
      if (f.id) await firstValueFrom(this.api.updateProject(f.id, body));
      else f.id = (await firstValueFrom(this.api.createProject(body))).id; // kept, so trying again updates it instead of adding a copy
      if (img) await firstValueFrom(this.api.setProjectImage(f.id, img.blob, img.name));
      this.closeForm();
      this.notice.set(isNew ? `${body.name} is now on the Our Work page.` : `${body.name} updated.`);
    } catch (e) {
      this.error.set(e instanceof Error && !(e as { status?: number }).status ? e.message : apiError(e));
    } finally {
      this.busy.set(false);
      this.load();
    }
  }

  protected remove(p: WebsiteProject): void {
    if (!confirm(`Delete ${p.name} from the website? This cannot be undone.`)) return;
    this.busy.set(true);
    this.api.deleteProject(p.id).subscribe({
      next: () => {
        if (this.form()?.id === p.id) this.closeForm();
        this.busy.set(false);
        this.error.set('');
        this.notice.set(`${p.name} deleted.`);
        this.load();
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(apiError(e));
      },
    });
  }

  private show(f: Form): void {
    this.clearFile();
    this.error.set('');
    this.notice.set('');
    this.form.set(f);
    setTimeout(() => document.getElementById('website-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  private clearFile(): void {
    if (this.preview()) URL.revokeObjectURL(this.preview());
    this.preview.set('');
    this.file = null;
  }

  private load(): void {
    this.api.projects().subscribe({ next: (d) => this.projects.set(d), error: (e) => this.error.set(apiError(e)) });
  }
}

/** Lets people paste "example.com" without https://. */
function withProtocol(url: string): string {
  const u = url.trim();
  return !u || /^https?:\/\//i.test(u) ? u.replace(/^https?/i, (p) => p.toLowerCase()) : `https://${u}`;
}

function isWebLink(url: string): boolean {
  try {
    return !/\s/.test(url) && new URL(url).hostname.includes('.');
  } catch {
    return false;
  }
}
