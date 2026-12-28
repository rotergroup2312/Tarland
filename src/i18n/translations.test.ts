import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UI_TRANSLATIONS } from './translations';
import {
  SEED_CATEGORIES,
  SEED_FAQS,
  SEED_PACKAGES,
  SEED_PAGE_BLOCKS,
  SEED_PARTNERS,
  SEED_POSTS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_TEAM,
  SEED_TESTIMONIALS,
  SEED_TOURS,
} from '../data/seedData';
import {
  SEED_TRANSLATION_MAP,
  localizeSeedTree,
  translateKnownLabel,
} from '../data/seedTranslations';
import type { Locale, LocalizedText } from '../types/tarland';

const LOCALES: Locale[] = ['az', 'en', 'ru', 'tr'];
const OPTIONAL_EMPTY_PATHS = new Set(['contact.heroTitlePre', 'contact.heroTitlePost']);

function assertSameShapeAndNonEmpty(base: unknown, target: unknown, path: string): void {
  if (typeof base === 'string') {
    assert.equal(typeof target, 'string', `Expected string at ${path}`);
    const relPath = path.replace(/^UI_TRANSLATIONS\.[a-z]+\./, '');
    if (!OPTIONAL_EMPTY_PATHS.has(relPath)) {
      assert.ok((target as string).trim().length > 0, `Expected non-empty string at ${path}`);
    }
    return;
  }
  if (typeof base === 'boolean' || typeof base === 'number') {
    assert.equal(typeof target, typeof base, `Type mismatch at ${path}`);
    return;
  }
  if (Array.isArray(base)) {
    assert.ok(Array.isArray(target), `Expected array at ${path}`);
    assert.equal((target as unknown[]).length, base.length, `Array length mismatch at ${path}`);
    base.forEach((item, idx) => {
      assertSameShapeAndNonEmpty(item, (target as unknown[])[idx], `${path}[${idx}]`);
    });
    return;
  }
  if (base && typeof base === 'object') {
    assert.ok(target && typeof target === 'object', `Expected object at ${path}`);
    for (const key of Object.keys(base as Record<string, unknown>)) {
      assertSameShapeAndNonEmpty(
        (base as Record<string, unknown>)[key],
        (target as Record<string, unknown>)[key],
        `${path}.${key}`
      );
    }
  }
}

function collectMissingLocalizedFields(node: unknown, path: string, missing: string[]): void {
  if (Array.isArray(node)) {
    node.forEach((item, idx) => collectMissingLocalizedFields(item, `${path}[${idx}]`, missing));
    return;
  }
  if (!node || typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;
  const keys = Object.keys(obj);
  const isLocalizedText =
    typeof obj.az === 'string' &&
    keys.every((k) => k === 'az' || k === 'en' || k === 'ru' || k === 'tr');

  if (isLocalizedText) {
    for (const lang of LOCALES) {
      const val = obj[lang];
      if (typeof val !== 'string' || val.trim().length === 0) {
        missing.push(`${path}.${lang} (az="${String(obj.az).slice(0, 40)}")`);
      }
    }
    return;
  }

  for (const key of keys) {
    collectMissingLocalizedFields(obj[key], `${path}.${key}`, missing);
  }
}

describe('UI_TRANSLATIONS completeness', () => {
  it('has complete, non-empty dictionaries matching AZ shape for EN, RU, and TR', () => {
    for (const locale of ['en', 'ru', 'tr'] as const) {
      assertSameShapeAndNonEmpty(UI_TRANSLATIONS.az, UI_TRANSLATIONS[locale], `UI_TRANSLATIONS.${locale}`);
      const c = UI_TRANSLATIONS[locale].contact;
      assert.ok(
        `${c.heroTitlePre}${c.heroTitleAccent}${c.heroTitlePost}`.trim().length > 0,
        `Empty contact hero title for ${locale}`
      );
    }
  });
});

describe('Seed data multilingual completeness', () => {
  it('has zero missing az/en/ru/tr fields across all seed collections and page blocks', () => {
    const missing: string[] = [];
    collectMissingLocalizedFields(SEED_CATEGORIES, 'SEED_CATEGORIES', missing);
    collectMissingLocalizedFields(SEED_TOURS, 'SEED_TOURS', missing);
    collectMissingLocalizedFields(SEED_PACKAGES, 'SEED_PACKAGES', missing);
    collectMissingLocalizedFields(SEED_SERVICES, 'SEED_SERVICES', missing);
    collectMissingLocalizedFields(SEED_POSTS, 'SEED_POSTS', missing);
    collectMissingLocalizedFields(SEED_TESTIMONIALS, 'SEED_TESTIMONIALS', missing);
    collectMissingLocalizedFields(SEED_FAQS, 'SEED_FAQS', missing);
    collectMissingLocalizedFields(SEED_TEAM, 'SEED_TEAM', missing);
    collectMissingLocalizedFields(SEED_PAGE_BLOCKS, 'SEED_PAGE_BLOCKS', missing);
    collectMissingLocalizedFields(SEED_SETTINGS.tagline, 'SEED_SETTINGS.tagline', missing);

    assert.deepEqual(missing, [], `Found missing translations:\n${missing.slice(0, 20).join('\n')}`);
  });

  it('localizeSeedTree fills missing fields without overwriting existing custom translations', () => {
    const knownAzKey = Object.keys(SEED_TRANSLATION_MAP)[0];
    assert.ok(knownAzKey, 'Expected at least one key in SEED_TRANSLATION_MAP');
    const sample: { title: LocalizedText } = {
      title: {
        az: knownAzKey,
        en: 'Custom Admin English Override',
      },
    };
    const result = localizeSeedTree(sample);
    assert.equal(result.title.en, 'Custom Admin English Override');
    assert.equal(result.title.ru, SEED_TRANSLATION_MAP[knownAzKey].ru);
    assert.equal(result.title.tr, SEED_TRANSLATION_MAP[knownAzKey].tr);
  });

  it('translateKnownLabel translates known meal, role, partner, address, and hours labels across EN/RU/TR', () => {
    const labels = [
      SEED_SETTINGS.address,
      SEED_SETTINGS.workingHours,
      'Dövlət Turizm Agentliyi',
      ...SEED_PACKAGES.map((p) => p.perks.meals),
      ...SEED_POSTS.map((p) => p.authorRole),
      ...SEED_TESTIMONIALS.map((t) => t.tourTitle),
    ];

    for (const label of labels) {
      assert.equal(translateKnownLabel(label, 'az'), label);
      for (const locale of ['en', 'ru', 'tr'] as const) {
        const translated = translateKnownLabel(label, locale);
        assert.ok(translated.trim().length > 0, `Empty translation for "${label}" in ${locale}`);
        assert.notEqual(
          translated,
          label,
          `Expected "${label}" to be translated for ${locale}, got original`
        );
      }
    }

    // Proper brand partner names pass through safely
    for (const partner of SEED_PARTNERS) {
      for (const locale of LOCALES) {
        assert.ok(translateKnownLabel(partner, locale).length > 0);
      }
    }

    // Blog tags & tour route map coordinate labels are localized across all locales
    const uniqueTags = Array.from(new Set(SEED_POSTS.flatMap((p) => p.tags)));
    for (const tag of uniqueTags) {
      assert.equal(translateKnownLabel(tag, 'az'), tag);
      for (const locale of ['en', 'ru', 'tr'] as const) {
        const translated = translateKnownLabel(tag, locale);
        assert.ok(translated.trim().length > 0, `Empty tag translation for "${tag}" in ${locale}`);
      }
      assert.notEqual(
        translateKnownLabel(tag, 'ru'),
        tag,
        `Expected Russian tag translation for "${tag}"`
      );
    }

    const uniqueCoordLabels = Array.from(new Set(SEED_TOURS.map((t) => t.coordinates.label)));
    for (const coord of uniqueCoordLabels) {
      assert.equal(translateKnownLabel(coord, 'az'), coord);
      assert.notEqual(
        translateKnownLabel(coord, 'ru'),
        coord,
        `Expected Russian route label translation for "${coord}"`
      );
      for (const locale of ['en', 'ru', 'tr'] as const) {
        assert.ok(translateKnownLabel(coord, locale).trim().length > 0);
      }
    }
  });
});
