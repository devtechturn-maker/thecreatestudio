import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PortfolioCategory, Project } from '../config/portfolio.data';
import { environment } from '../../../environments/environment';

export type PortfolioKind = 'POST' | 'CAROUSEL' | 'DESIGN';

export interface PortfolioImage {
  id: string;
  src: string;
  caption: string;
}

export interface PortfolioItem {
  id: string;
  kind: PortfolioKind;
  title: string;
  designClient: string | null;
  designType: string | null;
  showWhole: boolean;
  wide: boolean;
  images: PortfolioImage[];
}

export interface PortfolioClient {
  id: string;
  name: string;
  handle: string | null;
  instagramUrl: string | null;
  logo: string | null;
  posts: PortfolioItem[];
  carousels: PortfolioItem[];
}

export interface PortfolioData {
  clients: PortfolioClient[];
  designs: PortfolioItem[];
}

export interface ClientRequest {
  name: string;
  handle: string;
  instagramUrl: string;
}

export interface ItemRequest {
  kind: PortfolioKind;
  clientId: string | null;
  title: string;
  designClient?: string;
  designType?: string;
  showWhole?: boolean;
  wide?: boolean;
}

/** A project managed in Admin → Portfolio, shown on the Our Work page. */
export interface WebsiteProject {
  id: string;
  slug: string;
  name: string;
  categories: PortfolioCategory[];
  websiteUrl: string | null;
  summary: string;
  details: string | null;
  technologies: string[];
  image: string | null;
  featured: boolean;
  /** The image is a logo. */
  showWhole: boolean;
  /** Clicking the card opens the website instead of the details popup. */
  openWebsite: boolean;
  /** Posts shown on the card instead of the image. */
  cardImages: string[];
  gallery: PortfolioImage[];
}

export interface WebsiteProjectRequest {
  name: string;
  categories: PortfolioCategory[];
  websiteUrl: string;
  summary: string;
  details: string;
  /** Comma separated. */
  technologies: string;
  featured: boolean;
  showWhole: boolean;
  openWebsite: boolean;
}

/** Public portfolio, shown on the website's Portfolio page. */
@Injectable({ providedIn: 'root' })
export class PortfolioApi {
  private readonly http = inject(HttpClient);

  get(): Observable<PortfolioData> {
    return this.http.get<PortfolioData>(`${environment.apiBase}/public/portfolio`);
  }

  /** Our Work projects, in the shape the public pages use. */
  projects(): Observable<Project[]> {
    return this.http.get<WebsiteProject[]>(`${environment.apiBase}/public/portfolio/projects`).pipe(map((list) => list.map(toProject)));
  }
}

/** Admin portfolio endpoints (JWT added by authInterceptor). */
@Injectable({ providedIn: 'root' })
export class AdminPortfolioApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBase}/admin/portfolio`;

  all(): Observable<PortfolioData> {
    return this.http.get<PortfolioData>(this.base);
  }

  createClient(body: ClientRequest): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.base}/clients`, body);
  }

  updateClient(id: string, body: ClientRequest): Observable<void> {
    return this.http.put<void>(`${this.base}/clients/${id}`, body);
  }

  setLogo(id: string, file: Blob, name: string): Observable<void> {
    const form = new FormData();
    form.append('file', file, name);
    return this.http.post<void>(`${this.base}/clients/${id}/logo`, form);
  }

  deleteClient(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/clients/${id}`);
  }

  createItem(body: ItemRequest): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.base}/items`, body);
  }

  deleteItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/items/${id}`);
  }

  addImage(itemId: string, file: Blob, name: string, caption: string): Observable<{ id: string }> {
    const form = new FormData();
    form.append('file', file, name);
    form.append('caption', caption);
    return this.http.post<{ id: string }>(`${this.base}/items/${itemId}/images`, form);
  }

  deleteImage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/images/${id}`);
  }

  projects(): Observable<WebsiteProject[]> {
    return this.http.get<WebsiteProject[]>(`${this.base}/projects`);
  }

  createProject(body: WebsiteProjectRequest): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.base}/projects`, body);
  }

  updateProject(id: string, body: WebsiteProjectRequest): Observable<void> {
    return this.http.put<void>(`${this.base}/projects/${id}`, body);
  }

  setProjectImage(id: string, file: Blob, name: string): Observable<void> {
    const form = new FormData();
    form.append('file', file, name);
    return this.http.post<void>(`${this.base}/projects/${id}/image`, form);
  }

  deleteProject(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/projects/${id}`);
  }
}

function toProject(p: WebsiteProject): Project {
  return {
    slug: p.slug,
    title: p.name,
    categories: p.categories,
    image: p.image ?? '',
    logo: p.showWhole,
    cardPosts: p.cardImages.length ? p.cardImages : undefined,
    gallery: p.gallery.length ? p.gallery : undefined,
    summary: p.summary,
    details: p.details ?? '',
    technologies: p.technologies,
    liveUrl: p.websiteUrl ?? undefined,
    liveLabel: /^https?:\/\/(www\.)?instagram\.com\//i.test(p.websiteUrl ?? '') ? 'View on Instagram' : undefined,
    cardLink: p.openWebsite ? (p.websiteUrl ?? undefined) : undefined,
    featured: p.featured,
  };
}

/**
 * Shrinks a photo in the browser before upload so it stays under the server's 2 MB limit
 * and loads fast: at most `maxWidth` wide, WebP (JPEG where the browser cannot make WebP).
 */
export async function prepareImage(file: File, maxWidth = 1080): Promise<{ blob: Blob; name: string }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(`${file.name}: please choose a JPG, PNG or WebP image.`);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not process this image.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.85, 0.75, 0.6]) {
    let blob = await toBlob(canvas, 'image/webp', quality);
    if (blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality);
    if (blob.size <= 1_900_000) {
      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      return { blob, name: file.name.replace(/\.[^.]+$/, '') + '.' + ext };
    }
  }
  throw new Error(`${file.name}: image is too large even after shrinking.`);
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Could not process the image.'))), type, quality));
}
