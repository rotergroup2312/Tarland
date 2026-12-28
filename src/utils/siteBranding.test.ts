import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BRAND_LOGO_URL,
  getActiveSocialLinks,
  isSafeLogoUrl,
  normalizeBrandLogos,
  normalizeExternalUrl,
  normalizeSocialLinks,
  resolveBrandDisplayText,
  resolveBrandSlotDisplayMode,
  splitBrandWordmark,
  syncSettingsWithSocialLinks,
} from './siteBranding';
import { SEED_SETTINGS } from '../data/seedData';

test('isSafeLogoUrl allows relative paths, https URLs, and safe image data URLs while blocking XSS schemes', () => {
  assert.equal(isSafeLogoUrl('/favicon.svg'), true);
  assert.equal(isSafeLogoUrl('https://cdn.mytravel.az/logo.png'), true);
  assert.equal(isSafeLogoUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeLogoUrl('javascript:alert(1)'), false);
  assert.equal(isSafeLogoUrl('//evil.example/logo.png'), false);
  assert.equal(isSafeLogoUrl('data:text/html;base64,PHNjcmlwdD4='), false);
});

test('normalizeExternalUrl upgrades bare domains and rejects unsafe protocols', () => {
  assert.equal(normalizeExternalUrl('https://instagram.com/mytravel'), 'https://instagram.com/mytravel');
  assert.equal(normalizeExternalUrl('tiktok.com/@mytravel'), 'https://tiktok.com/@mytravel');
  assert.equal(normalizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(normalizeExternalUrl('   '), '');
});

test('normalizeBrandLogos falls back to default Tarland Travel icon and text displayMode for empty or unsafe slots', () => {
  const normalized = normalizeBrandLogos({
    siteName: 'Tarland Travel',
    logos: {
      navbarLogo: 'https://cdn.mytravel.az/nav.png',
      footerLogo: 'javascript:alert(1)',
      adminLogo: '',
      lightLogo: '/favicon.svg',
      faviconUrl: '',
      showWhiteBackdropOnDark: false,
    },
  });

  assert.equal(normalized.navbarLogo, 'https://cdn.mytravel.az/nav.png');
  assert.equal(normalized.footerLogo, DEFAULT_BRAND_LOGO_URL);
  assert.equal(normalized.adminLogo, DEFAULT_BRAND_LOGO_URL);
  assert.equal(normalized.faviconUrl, DEFAULT_BRAND_LOGO_URL);
  assert.equal(normalized.showWhiteBackdropOnDark, false);
  assert.equal(normalized.displayMode, 'text');
  assert.equal(normalized.brandText, '');
});

test('resolveBrandSlotDisplayMode and resolveBrandDisplayText support text ("Ad") logo mode and fallbacks', () => {
  const textLogos = normalizeBrandLogos({
    siteName: 'Tarland Travel',
    logos: {
      navbarLogo: DEFAULT_BRAND_LOGO_URL,
      footerLogo: DEFAULT_BRAND_LOGO_URL,
      adminLogo: DEFAULT_BRAND_LOGO_URL,
      lightLogo: DEFAULT_BRAND_LOGO_URL,
      faviconUrl: DEFAULT_BRAND_LOGO_URL,
      showWhiteBackdropOnDark: true,
      displayMode: 'text',
      slotModes: {
        navbar: 'image',
        footer: 'text',
      },
      brandText: '  test@travel  ',
      brandSubtext: '  TRAVEL AGENCY ',
    },
  });

  assert.equal(textLogos.displayMode, 'text');
  assert.equal(textLogos.brandText, 'test@travel');
  assert.equal(textLogos.brandSubtext, 'TRAVEL AGENCY');
  assert.equal(resolveBrandSlotDisplayMode(textLogos, 'navbar'), 'image');
  assert.equal(resolveBrandSlotDisplayMode(textLogos, 'footer'), 'text');
  assert.equal(resolveBrandSlotDisplayMode(textLogos, 'admin'), 'text');

  assert.equal(
    resolveBrandDisplayText({ siteName: 'My Travel Co', logos: textLogos }),
    'test@travel'
  );
  assert.equal(
    resolveBrandDisplayText({
      siteName: 'My Travel Co',
      logos: { ...textLogos, brandText: '' },
    }),
    'My Travel Co'
  );
  assert.equal(
    resolveBrandDisplayText({ siteName: '', logos: { ...textLogos, brandText: '' } }),
    'Tarland Travel'
  );
});

test('splitBrandWordmark highlights @ and multi-word accents cleanly', () => {
  assert.deepEqual(splitBrandWordmark('test@travel'), {
    prefix: 'test',
    accent: '@',
    suffix: 'travel',
  });
  assert.deepEqual(splitBrandWordmark('Tarland Travel'), {
    prefix: 'Tarland ',
    accent: 'Travel',
    suffix: '',
  });
  assert.deepEqual(splitBrandWordmark('Tarland'), {
    prefix: 'Tarland',
    accent: '',
    suffix: '',
  });
});

test('normalizeSocialLinks migrates legacy settings when socialLinks is absent and filters disabled links', () => {
  const migrated = normalizeSocialLinks({
    instagramUrl: 'https://instagram.com/mytravel',
    facebookUrl: 'https://facebook.com/mytravel',
    linkedinUrl: '',
  });
  assert.equal(migrated.length, 2);
  assert.equal(migrated[0].platform, 'instagram');

  const active = getActiveSocialLinks({
    instagramUrl: '',
    facebookUrl: '',
    linkedinUrl: '',
    socialLinks: [
      { id: '1', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/a', enabled: true },
      { id: '2', platform: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@a', enabled: false },
      { id: '3', platform: 'youtube', label: 'YouTube', url: 'javascript:void(0)', enabled: true },
    ],
  });
  assert.equal(active.length, 1);
  assert.equal(active[0].platform, 'instagram');
});

test('syncSettingsWithSocialLinks keeps legacy fields aligned with socialLinks', () => {
  const updated = syncSettingsWithSocialLinks(SEED_SETTINGS, [
    { id: 's1', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/mytravel_az', enabled: true },
    { id: 's2', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com/@mytravel', enabled: true },
  ]);
  assert.equal(updated.instagramUrl, 'https://instagram.com/mytravel_az');
  assert.equal(updated.socialLinks?.length, 2);
});
