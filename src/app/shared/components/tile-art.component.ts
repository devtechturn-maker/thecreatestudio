import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/*
 * Small illustrations for the service pages: a mini browser, dashboard, phone, post or
 * search result drawn in the brand colours. Pure SVG, no image files, so nothing can fail to load.
 * The SVG strings below are static (no user input), so trusting them is safe.
 */

const r = (x: number, y: number, w: number, h: number, c = 'b', rx = 3) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const circle = (x: number, y: number, rad: number, c = 'b') => `<circle class="${c}" cx="${x}" cy="${y}" r="${rad}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, c = 'l') => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const path = (d: string, c = 'l') => `<path class="${c}" d="${d}"/>`;
const text = (x: number, y: number, s: string, c = 'tx') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;

/** Browser window at 20,12 (200 × 116); content area starts at y = 30. */
const browser = (body: string) =>
  r(20, 12, 200, 116, 'f', 8) + r(20, 12, 200, 14, 'fh', 8) + r(20, 20, 200, 6, 'fh', 0) +
  circle(29, 19, 2.2, 'c') + circle(36, 19, 2.2, 'y') + circle(43, 19, 2.2, 'm') + r(56, 16, 90, 6, 'bar', 3) + body;

/** Phone at cx (58 × 116); screen starts at y = 22. */
const phone = (cx: number, body: string, y0 = 12) =>
  r(cx - 29, y0, 58, 116, 'f', 10) + r(cx - 9, y0 + 4, 18, 3, 'bar', 1.5) + body;

const SCENES: Record<string, string> = {
  // ---------- Websites ----------
  business: browser(r(30, 34, 70, 7, 't') + r(30, 45, 52, 5, 'b') + r(30, 54, 30, 9, 'y', 4) + r(118, 34, 92, 40, 'm2', 5) +
    r(30, 84, 56, 34, 'b2', 5) + r(92, 84, 56, 34, 'b2', 5) + r(154, 84, 56, 34, 'b2', 5) + circle(42, 96, 5, 'y') + circle(104, 96, 5, 'c') + circle(166, 96, 5, 'm')),
  corporate: browser(r(30, 32, 180, 8, 'b') + r(30, 44, 180, 38, 'm2', 5) + r(46, 56, 80, 7, 't') + r(46, 67, 50, 5, 'b') +
    r(30, 88, 56, 4, 't') + r(30, 96, 56, 3, 'b') + r(30, 102, 50, 3, 'b') + r(92, 88, 56, 4, 't') + r(92, 96, 56, 3, 'b') + r(154, 88, 56, 4, 't') + r(154, 96, 56, 3, 'b') + r(30, 112, 36, 8, 'y', 4)),
  portfolio: browser(r(30, 34, 54, 40, 'c', 4) + r(90, 34, 54, 26, 'm', 4) + r(150, 34, 60, 50, 'y', 4) + r(30, 80, 54, 38, 'm2', 4) +
    r(90, 66, 54, 52, 'b2', 4) + r(150, 90, 60, 28, 'c2', 4) + circle(117, 92, 9, 'y')),
  landing: browser(r(55, 38, 130, 9, 't') + r(75, 51, 90, 5, 'b') + r(95, 62, 50, 12, 'y', 6) + r(40, 84, 160, 34, 'b2', 6) +
    r(52, 94, 60, 8, 'bar', 4) + r(118, 94, 40, 8, 'bar', 4) + r(164, 94, 26, 8, 'c', 4) + r(52, 108, 90, 3, 'b')),
  ecommerce: browser(r(30, 32, 180, 7, 'b') + circle(203, 35.5, 4, 'y') +
    [30, 92, 154].map((x, i) => r(x, 44, 56, 44, ['m2', 'c2', 'y2'][i], 4) + r(x, 92, 40, 4, 't') + r(x, 99, 24, 4, 'y') + r(x + 38, 97, 18, 9, 'c', 4)).join('') +
    r(30, 112, 180, 6, 'b')),
  wordpress: browser(r(30, 32, 126, 34, 'm2', 4) + r(30, 70, 120, 5, 't') + r(30, 79, 126, 3, 'b') + r(30, 85, 110, 3, 'b') +
    r(30, 94, 60, 24, 'c2', 4) + r(96, 94, 60, 24, 'y2', 4) + r(164, 32, 46, 86, 'b2', 4) + circle(187, 47, 10, 'y') + r(172, 64, 30, 3, 'b') + r(172, 71, 30, 3, 'b') + r(172, 78, 24, 3, 'b') +
    text(181, 52, 'W', 'txd')),
  custom: browser(r(30, 34, 180, 84, 'code', 4) + text(42, 56, '&lt;/&gt;', 'tcode') + r(42, 68, 70, 4, 'y') + r(52, 77, 90, 4, 'm') + r(52, 86, 60, 4, 'c') + r(42, 95, 40, 4, 'y') + r(132, 62, 66, 46, 'm2', 5) + path('M146 96l12-14 10 9 14-16', 'ly')),
  responsive: r(14, 22, 132, 90, 'f', 7) + r(14, 22, 132, 10, 'fh', 7) + r(22, 40, 70, 6, 't') + r(22, 52, 116, 30, 'm2', 4) + r(22, 88, 50, 16, 'b2', 3) + r(78, 88, 60, 16, 'b2', 3) +
    r(140, 36, 62, 86, 'f', 7) + r(148, 46, 46, 5, 't') + r(148, 56, 46, 26, 'c2', 3) + r(148, 88, 46, 22, 'b2', 3) +
    r(192, 58, 36, 66, 'f', 8) + r(198, 70, 24, 4, 't') + r(198, 78, 24, 18, 'y2', 3) + r(198, 100, 24, 14, 'b2', 3),

  // ---------- Web applications ----------
  webapp: browser(r(20, 26, 40, 102, 'side', 0) + [36, 48, 60, 72].map((y, i) => r(28, y, 24, 5, i === 0 ? 'y' : 'b')).join('') +
    r(68, 34, 66, 36, 'm2', 5) + r(140, 34, 70, 36, 'c2', 5) + r(68, 76, 142, 42, 'b2', 5) + path('M76 108l18-12 16 6 20-16 18 8 20-14 30 4', 'ly')),
  dashboard: browser([30, 76, 122, 168].map((x, i) => r(x, 34, 42, 24, 'b2', 4) + r(x + 6, 40, 16, 4, 'b') + r(x + 6, 48, 24, 5, ['y', 'm', 'c', 't'][i])).join('') +
    [0, 1, 2, 3, 4, 5, 6].map((i) => r(34 + i * 14, 112 - [30, 44, 24, 52, 38, 46, 34][i], 9, [30, 44, 24, 52, 38, 46, 34][i], i === 3 ? 'y' : 'm', 2)).join('') +
    circle(172, 92, 20, 'b2') + path('M172 72a20 20 0 0 1 17 30L172 92Z', 'yfill') + circle(172, 92, 9, 'f')),
  crm: browser([36, 56, 76, 96].map((y, i) => circle(40, y, 6, ['y', 'c', 'm', 'y'][i]) + r(52, y - 4, 56, 4, 't') + r(52, y + 2, 36, 3, 'b')).join('') +
    [120, 152, 184].map((x, i) => r(x, 32, 28, 86, 'b2', 4) + r(x + 4, 37, 20, 3, 'b') + r(x + 4, 44, 20, 14, ['m2', 'c2', 'y2'][i], 3) + (i < 2 ? r(x + 4, 62, 20, 14, 'm2', 3) : '')).join('')),
  erp: browser([0, 1, 2, 3, 4, 5].map((i) => {
    const x = 34 + (i % 3) * 60, y = 34 + Math.floor(i / 3) * 44;
    return r(x, y, 50, 38, 'b2', 6) + circle(x + 14, y + 14, 7, ['y', 'm', 'c', 'm', 'c', 'y'][i]) + r(x + 8, y + 27, 34, 4, 'b');
  }).join('')),
  saas: browser([34, 94, 154].map((x, i) => r(x, 34 - (i === 1 ? 4 : 0), 52, 88 + (i === 1 ? 4 : 0), i === 1 ? 'y2' : 'b2', 6) + r(x + 8, 40, 26, 4, 'b') + r(x + 8, 50, 30, 8, i === 1 ? 'y' : 't') +
    [66, 74, 82, 90].map((y) => r(x + 8, y, 36, 3, 'b')).join('') + r(x + 8, 104, 36, 10, i === 1 ? 'y' : 'bar', 5)).join('')),
  management: browser([30, 92, 154].map((x, i) => r(x, 32, 56, 86, 'b2', 5) + r(x + 6, 37, 26, 4, ['y', 'm', 'c'][i]) +
    [46, 66, 86].slice(0, 3 - (i === 2 ? 1 : 0)).map((y) => r(x + 6, y, 44, 16, 'f', 3) + r(x + 10, y + 5, 30, 3, 'b')).join('')).join('')),
  api: browser(line(60, 74, 120, 50, 'ly') + line(60, 74, 120, 98, 'ly') + line(120, 50, 180, 74, 'ly') + line(120, 98, 180, 74, 'ly') + line(120, 50, 120, 98, 'l') +
    circle(60, 74, 13, 'y') + circle(120, 50, 11, 'm') + circle(120, 98, 11, 'c') + circle(180, 74, 13, 'm2') + text(52, 78, '{ }', 'txd') + text(169, 77, 'API', 'tsl')),
  database: browser(r(34, 40, 64, 70, 'm2', 4) + `<ellipse class="m" cx="66" cy="40" rx="32" ry="9"/><ellipse class="b2" cx="66" cy="62" rx="32" ry="9"/><ellipse class="b2" cx="66" cy="84" rx="32" ry="9"/><ellipse class="b2" cx="66" cy="106" rx="32" ry="9"/>` +
    r(112, 36, 98, 80, 'b2', 5) + r(112, 36, 98, 12, 'y2', 5) + [56, 68, 80, 92, 104].map((y) => r(118, y, 24, 4, 't') + r(148, y, 26, 4, 'b') + r(180, y, 22, 4, 'b')).join('')),

  // ---------- Mobile ----------
  android: phone(120, r(97, 26, 46, 8, 't') + r(97, 38, 46, 30, 'm2', 5) + [74, 88, 102].map((y, i) => circle(103, y + 4, 4, ['y', 'c', 'm'][i]) + r(111, y + 1, 30, 4, 'b')).join('') + circle(133, 116, 7, 'y')),
  ios: phone(120, r(97, 26, 46, 9, 't') + r(97, 40, 21, 21, 'y2', 5) + r(122, 40, 21, 21, 'c2', 5) + r(97, 65, 21, 21, 'm2', 5) + r(122, 65, 21, 21, 'b2', 5) + r(97, 92, 46, 20, 'b2', 5) + r(108, 120, 24, 2.5, 'bar', 1.2)),
  cross: phone(82, r(59, 28, 46, 30, 'm2', 5) + r(59, 64, 46, 5, 't') + r(59, 74, 34, 4, 'b') + r(59, 88, 46, 14, 'y', 6), 16) +
    phone(158, r(135, 28, 46, 30, 'c2', 5) + r(135, 64, 46, 5, 't') + r(135, 74, 34, 4, 'b') + r(135, 88, 46, 14, 'y', 6), 8) + path('M114 70h12m-4-4 4 4-4 4', 'ly'),
  flutter: phone(120, r(97, 26, 46, 8, 't') + path('M108 52l20-20h12l-20 20Zm0 0 12 12h12l-12-12 12-12', 'yfill') + r(97, 80, 46, 14, 'b2', 4) + r(97, 98, 46, 14, 'b2', 4) + r(102, 84, 26, 4, 'm') + r(102, 102, 20, 4, 'c')),
  reactnative: phone(120, `<g class="spin"><ellipse class="lm" cx="120" cy="56" rx="20" ry="8"/><ellipse class="lm" cx="120" cy="56" rx="20" ry="8" transform="rotate(60 120 56)"/><ellipse class="lm" cx="120" cy="56" rx="20" ry="8" transform="rotate(-60 120 56)"/></g>` + circle(120, 56, 3.5, 'm') +
    r(97, 84, 46, 6, 't') + r(97, 96, 34, 4, 'b') + r(97, 108, 46, 10, 'y', 5)),
  business_app: phone(120, r(97, 26, 30, 6, 'b') + r(97, 36, 46, 10, 't') + r(97, 52, 46, 34, 'b2', 5) + [0, 1, 2, 3, 4].map((i) => r(102 + i * 8, 80 - [10, 18, 12, 24, 16][i], 5, [10, 18, 12, 24, 16][i], i === 3 ? 'y' : 'm', 1.5)).join('') +
    r(97, 92, 21, 22, 'y2', 4) + r(122, 92, 21, 22, 'c2', 4)),
  custom_mobile: phone(120, r(97, 26, 46, 30, 'c2', 5) + circle(120, 41, 8, 'y') + r(97, 62, 46, 5, 't') + r(97, 72, 46, 14, 'b2', 4) + r(97, 90, 46, 14, 'b2', 4) + r(101, 76, 20, 4, 'm') + r(101, 94, 28, 4, 'y') + r(97, 110, 46, 8, 'y', 4)),

  // ---------- UI/UX ----------
  web_ux: browser(r(30, 34, 110, 9, 't') + r(30, 48, 80, 5, 'b') + r(30, 60, 40, 12, 'y', 6) + r(30, 80, 180, 38, 'b2', 5) + r(150, 34, 60, 38, 'm2', 5) +
    path('M78 62v18l5-5 4 9 3-1-4-9h7Z', 'cur') + r(104, 60, 60, 14, 'note', 4) + text(110, 70, 'CTA +12%', 'tsm')),
  mobile_ux: phone(96, r(73, 26, 46, 8, 't') + r(73, 38, 46, 34, 'y2', 5) + r(73, 78, 46, 12, 'b2', 4) + r(73, 94, 46, 12, 'b2', 4)) +
    [30, 52, 74, 96].map((y, i) => r(150, y, 22, 16, ['y', 'c', 'm', 't'][i], 4) + r(178, y + 5, 36, 5, 'b')).join(''),
  wireframe: browser(r(30, 34, 180, 30, 'wf', 3) + line(30, 34, 210, 64, 'lw') + line(210, 34, 30, 64, 'lw') + r(30, 70, 56, 48, 'wf', 3) + r(92, 70, 56, 48, 'wf', 3) + r(154, 70, 56, 48, 'wf', 3) +
    r(36, 106, 40, 4, 'b') + r(98, 106, 40, 4, 'b') + r(160, 106, 40, 4, 'b')),
  prototype: r(14, 26, 58, 96, 'f', 8) + r(91, 20, 58, 96, 'f', 8) + r(168, 26, 58, 96, 'f', 8) +
    r(20, 34, 46, 22, 'm2', 4) + r(20, 62, 46, 10, 'y', 5) + r(97, 28, 46, 30, 'c2', 4) + r(97, 64, 46, 5, 't') + r(97, 76, 46, 10, 'y', 5) + r(174, 34, 46, 46, 'y2', 4) + circle(197, 57, 9, 'y') +
    path('M66 67q14 0 25-10', 'ly') + path('M143 81q14 0 25-20', 'ly') + circle(91, 57, 2.5, 'y') + circle(168, 61, 2.5, 'y'),
  dashboard_design: browser(r(30, 34, 180, 84, 'grid', 4) + [50, 70, 90, 110].map((y) => line(30, y, 210, y, 'lg')).join('') +
    path('M36 104l26-18 24 8 28-26 26 12 30-30 30 10', 'ly') + path('M36 110l26-8 24 4 28-14 26 6 30-14 30 2', 'lm') + r(150, 38, 54, 18, 'note', 4) + r(156, 44, 30, 5, 'y')),
  ux_opt: browser([0, 1, 2, 3].map((i) => r(40 + i * 12, 36 + i * 20, 160 - i * 24, 14, ['m', 'y', 'c', 'y2'][i], 4)).join('') +
    text(206, 47, '100', 'tsl') + text(194, 67, '72', 'tsl') + text(182, 87, '48', 'tsl') + text(170, 107, '31', 'tsl')),

  // ---------- Digital marketing (keyed by service id) ----------
  'social-media': browser(r(30, 32, 60, 6, 't') + r(180, 32, 30, 7, 'y', 3.5) +
    [0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((col) => {
      const x = 30 + col * 36.5, y = 45 + row * 26, fill = ({ '0-1': 'c', '0-3': 'm', '1-0': 'y', '1-2': 'm', '1-4': 'c', '2-1': 'm', '2-3': 'y' } as Record<string, string>)[`${row}-${col}`];
      return r(x, y, 33, 22, 'b2', 3) + (fill ? r(x + 3, y + 3, 27, 16, fill, 2) : '');
    }).join('')).join('')),
  'graphic-design': r(74, 12, 92, 115, 'note', 4) + r(82, 20, 76, 62, 'm', 3) + circle(120, 51, 20, 'y') + path('M82 82l24-26 18 18 12-12 22 20Z', 'cfill') +
    r(82, 90, 56, 7, 'inkfill', 2) + r(82, 101, 38, 4, 'grey', 2) + r(82, 112, 26, 8, 'c', 4) +
    r(100, 31, 40, 40, 'sel', 0) + [[100, 31], [140, 31], [100, 71], [140, 71]].map(([x, y]) => r(x - 2, y - 2, 4, 4, 'y', 0)).join('') +
    path('M148 74v18l5-5 4 9 3-1-4-9h7Z', 'cur') + [28, 48, 68, 88].map((y, i) => circle(40, y, 7, ['y', 'c', 'm', 't'][i])).join('') + r(184, 28, 34, 5, 'b') + r(184, 39, 26, 5, 'b') + r(184, 50, 30, 5, 'b'),
  video: r(44, 12, 152, 74, 'f', 7) + r(50, 18, 140, 62, 'm2', 4) + circle(120, 49, 15, 'y') + path('M115 41l13 8-13 8Z', 'inkfill') +
    r(20, 94, 200, 34, 'f', 6) + r(26, 99, 62, 10, 'm', 2) + r(91, 99, 44, 10, 'c', 2) + r(138, 99, 76, 10, 'm', 2) + r(26, 113, 110, 9, 'y2', 2) + r(140, 113, 50, 9, 'y2', 2) +
    `<g class="scan">${line(28, 92, 28, 130, 'ly')}${circle(28, 92, 3, 'y')}</g>`,
  seo: browser(r(30, 33, 180, 13, 'b2', 6.5) + r(38, 37.5, 60, 4, 't') + circle(201, 39.5, 3.5, 'y') +
    r(30, 52, 180, 26, 'y', 4) + r(38, 58, 70, 5, 'inkfill') + r(38, 67, 120, 3.5, 'grey2') + path('M196 70v-10m-4 4 4-4 4 4', 'lk') +
    [86, 104].map((y) => r(34, y, 60, 4, 't') + r(34, y + 7, 130, 3, 'b')).join('')),
  geo: r(20, 12, 200, 116, 'f', 8) + r(112, 22, 98, 18, 'm2', 9) + r(122, 29, 74, 4, 't') +
    path('M40 50l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z', 'yfill') + r(58, 52, 140, 5, 'b') + r(58, 63, 40, 5, 'b') + r(102, 60, 62, 11, 'y', 3) + r(108, 64, 48, 3.5, 'inkfill') + r(168, 63, 30, 5, 'b') + r(58, 75, 110, 5, 'b') +
    r(58, 92, 44, 22, 'b2', 4) + r(64, 98, 22, 3, 't') + r(64, 105, 30, 3, 'b') + r(108, 92, 44, 22, 'b2', 4) + r(114, 98, 22, 3, 't') + r(114, 105, 30, 3, 'b'),
  ads: r(20, 16, 78, 108, 'f', 7) + r(27, 23, 64, 52, 'c', 4) + circle(59, 49, 14, 'y') + r(27, 81, 50, 5, 't') + r(27, 91, 58, 3.5, 'b') + r(27, 104, 36, 12, 'y', 4) +
    r(108, 16, 112, 108, 'f', 7) + r(116, 24, 40, 5, 'b') + r(116, 34, 60, 8, 't') + [60, 78, 96].map((y) => line(116, y, 212, y, 'lg')).join('') + path('M116 104l18-6 16 2 18-20 16-4 26-26', 'ly') + circle(210, 50, 4, 'y') + path('M116 110l24-3 24-4 24-5 22-4', 'lm'),
  stories: phone(120, [0, 1, 2, 3].map((i) => r(97 + i * 11.8, 23, 10, 2, i < 2 ? 't' : 'b', 1)).join('') + r(97, 29, 46, 90, 'c', 5) + circle(120, 62, 14, 'y') + r(103, 84, 34, 6, 't') + r(107, 94, 26, 4, 'note') + r(108, 105, 24, 9, 'y', 4.5)) +
    [30, 62].map((x, i) => `<circle class="${i ? 'lm' : 'ly'}" cx="${x}" cy="70" r="13"/>` + circle(x, 70, 9, i ? 'c' : 'm')).join('') + [178, 210].map((x, i) => `<circle class="${i ? 'lm' : 'ly'}" cx="${x}" cy="70" r="13"/>` + circle(x, 70, 9, i ? 'y' : 'm')).join(''),
  email: r(24, 42, 84, 58, 'note', 5) + path('M26 46l40 30 40-30', 'lk') + circle(104, 44, 9, 'c') + text(101.4, 48, '1', 'tsl') +
    path('M108 71h26m0 0c14 0 10-38 26-38m-26 38h26m-26 0c14 0 10 38 26 38', 'ly') + [33, 71, 109].map((y, i) => r(162, y - 12, 56, 24, 'f', 6) + circle(174, y, 5, ['y', 'm', 'c'][i]) + r(184, y - 5, 26, 4, 't') + r(184, y + 2, 18, 3, 'b')).join(''),
  branding: r(20, 14, 112, 112, 'f', 7) + path('M50 92V50h30a14 14 0 0 1 0 28H64m18 0 16 14', 'lbig') + r(140, 14, 38, 34, 'y', 6) + r(182, 14, 38, 34, 'c', 6) + r(140, 52, 38, 34, 'm', 6) + r(182, 52, 38, 34, 'note', 6) +
    r(140, 90, 80, 36, 'f', 6) + text(148, 114, 'Aa', 'tbig') + r(178, 100, 34, 4, 't') + r(178, 109, 24, 4, 'b'),
  consultation: r(20, 12, 108, 116, 'f', 7) + r(30, 22, 50, 6, 't') + [40, 58, 76, 94].map((y, i) => circle(37, y + 5, 6, i < 3 ? 'y' : 'b2') + (i < 3 ? path(`M34 ${y + 5}l2.5 2.5 4-5`, 'lk') : '') + r(50, y, 62, 4, 't') + r(50, y + 7, 44, 3, 'b')).join('') +
    r(138, 12, 82, 54, 'f', 7) + path('M156 54a23 23 0 0 1 46 0', 'lgauge') + path('M156 54a23 23 0 0 1 38-17.500', 'ly') + r(138, 74, 82, 54, 'f', 7) + [0, 1, 2, 3, 4].map((i) => r(148 + i * 13, 120 - (10 + i * 7), 8, 10 + i * 7, i === 4 ? 'y' : 'm', 2)).join(''),
};

/** Which illustration each development tile name gets. */
const SCENE_FOR: Record<string, string> = {
  'Business Websites': 'business', 'Corporate Websites': 'corporate', 'Portfolio Websites': 'portfolio', 'Landing Pages': 'landing',
  'E-commerce Websites': 'ecommerce', 'WordPress Websites': 'wordpress', 'Custom Websites': 'custom', 'Responsive Websites': 'responsive',
  'Custom Web Applications': 'webapp', 'Admin Dashboards': 'dashboard', 'CRM Systems': 'crm', 'ERP Solutions': 'erp',
  'SaaS Platforms': 'saas', 'Management Systems': 'management', 'API Integrations': 'api', 'Database-Driven Applications': 'database',
  'Android Applications': 'android', 'iOS Applications': 'ios', 'Cross-Platform Applications': 'cross', 'Flutter Applications': 'flutter',
  'React Native Applications': 'reactnative', 'Business Applications': 'business_app', 'Custom Mobile Applications': 'custom_mobile',
  'Website UI/UX': 'web_ux', 'Mobile App UI/UX': 'mobile_ux', 'Wireframing': 'wireframe', 'Prototyping': 'prototype',
  'Dashboard Design': 'dashboard_design', 'User Experience Optimization': 'ux_opt',
};

@Component({
  selector: 'app-tile-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None, // the SVG is inserted as HTML, so styles must not be scoped
  template: `<svg class="tile-art" viewBox="0 0 240 140" role="img" [attr.aria-label]="(label() || name()) + ' illustration'" [innerHTML]="svg()"></svg>`,
  styles: `
    app-tile-art { display: block; }
    .tile-art { display: block; width: 100%; height: auto; background: var(--teal); }
    .tile-art .f { fill: var(--teal-deep); stroke: rgba(254, 248, 224, .22); stroke-width: 1; }
    .tile-art .fh { fill: #0a3d45; }
    .tile-art .bar { fill: rgba(254, 248, 224, .16); }
    .tile-art .b { fill: rgba(185, 221, 225, .35); }
    .tile-art .b2 { fill: rgba(185, 221, 225, .12); }
    .tile-art .t { fill: var(--cream); }
    .tile-art .y { fill: var(--yellow); } .tile-art .y2 { fill: rgba(254, 225, 25, .22); }
    .tile-art .c { fill: var(--coral); } .tile-art .c2 { fill: rgba(255, 107, 95, .25); }
    .tile-art .m { fill: var(--mint); } .tile-art .m2 { fill: rgba(128, 228, 208, .22); }
    .tile-art .side { fill: #0a3d45; }
    .tile-art .code { fill: #052227; }
    .tile-art .grid { fill: rgba(185, 221, 225, .06); }
    .tile-art .wf { fill: none; stroke: rgba(185, 221, 225, .5); stroke-dasharray: 4 3; }
    .tile-art .note { fill: var(--cream); }
    .tile-art .l, .tile-art .lw, .tile-art .lg { fill: none; stroke: rgba(185, 221, 225, .35); stroke-width: 1.5; }
    .tile-art .lg { stroke-width: 1; stroke: rgba(185, 221, 225, .12); }
    .tile-art .ly { fill: none; stroke: var(--yellow); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
    .tile-art .lm { fill: none; stroke: var(--mint); stroke-width: 2; }
    .tile-art .yfill { fill: var(--yellow); }
    .tile-art .cfill { fill: var(--coral); } .tile-art .inkfill { fill: var(--ink); } .tile-art .grey { fill: rgba(26, 21, 1, .3); } .tile-art .grey2 { fill: rgba(26, 21, 1, .45); }
    .tile-art .sel { fill: none; stroke: var(--teal); stroke-width: 1; }
    .tile-art .lk { fill: none; stroke: var(--ink); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .tile-art .lbig { fill: none; stroke: var(--yellow); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
    .tile-art .lgauge { fill: none; stroke: rgba(185, 221, 225, .22); stroke-width: 2.5; stroke-linecap: round; }
    .tile-art .tbig { fill: var(--cream); font-size: 20px; font-family: var(--f-display); font-weight: 700; }
    .tile-art .scan { animation: tile-scan 7s linear infinite; }
    @keyframes tile-scan { to { transform: translateX(184px); } }
    .tile-art .cur { fill: var(--cream); stroke: var(--ink); stroke-width: 1; }
    .tile-art .tx, .tile-art .txd, .tile-art .tcode, .tile-art .tsm { font-family: var(--f-display); font-weight: 800; }
    .tile-art .txd { fill: var(--ink); font-size: 11px; }
    .tile-art .tcode { fill: var(--mint); font-size: 14px; }
    .tile-art .tsm { fill: var(--ink); font-size: 8px; }
    .tile-art .tsl { fill: var(--cream); font-size: 8px; font-family: var(--f-display); font-weight: 800; }
    .tile-art .spin { transform-origin: 120px 56px; animation: tile-spin 12s linear infinite; }
    @keyframes tile-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .tile-art .spin, .tile-art .scan { animation: none; } }
  `,
})
export class TileArtComponent {
  /** A development tile name, or a marketing service id. */
  readonly name = input.required<string>();
  readonly label = input('');
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly svg = computed(() => this.sanitizer.bypassSecurityTrustHtml(SCENES[SCENE_FOR[this.name()] ?? this.name()] ?? SCENES['custom']));
}
