import React, { useState } from 'react';
import { Bold, Heading2, List, Plus, Save, Trash2, X } from 'lucide-react';
import type {
  BlogPost,
  Category,
  Locale,
  MediaAsset,
  PublishStatus,
  Tour,
} from '../../types/tarland';
import { createSafeId, slugifyAz } from '../../utils/tarlandLogic';
import { BrandSelect } from '../../components/ui/BrandSelect';

const LANGS: { id: Locale; label: string }[] = [
  { id: 'az', label: 'AZ (Əsas)' },
  { id: 'en', label: 'EN' },
  { id: 'ru', label: 'RU' },
  { id: 'tr', label: 'TR' },
];

export const TourEditorModal: React.FC<{
  tour: Tour | null;
  categories: Category[];
  media: MediaAsset[];
  onClose: () => void;
  onSave: (tour: Tour) => Promise<void>;
}> = ({ tour, categories, media, onClose, onSave }) => {
  const [lang, setLang] = useState<Locale>('az');
  const [form, setForm] = useState<Tour>(
    tour || {
      id: createSafeId('tour'),
      slug: '',
      code: `ATL-2026-${Math.floor(100 + Math.random() * 899)}`,
      categoryId: categories[0]?.id || 'cat-avropa',
      title: { az: '', en: '', ru: '', tr: '' },
      destination: { az: '', en: '', ru: '', tr: '' },
      country: '',
      summary: { az: '', en: '', ru: '', tr: '' },
      description: { az: '', en: '', ru: '', tr: '' },
      price: 990,
      originalPrice: 1150,
      durationDays: 5,
      durationNights: 4,
      hotelStars: 4,
      flightInfo: { az: 'Birbaşa AZAL uçuşu' },
      transferIncluded: true,
      visaSupport: true,
      azerbaijaniGuide: true,
      directFlight: true,
      groupSizeMax: 16,
      rating: 4.9,
      reviewsCount: 12,
      badge: { az: 'Yeni 2026' },
      coverImage: media[0]?.url || '',
      gallery: [media[0]?.url || ''],
      itinerary: [
        {
          day: 1,
          title: { az: 'Gəliş və otelə yerləşmə' },
          description: { az: 'Hava limanında qarşılanma və şəhər tanışlığı.' },
          meals: 'Səhər yeməyi',
          hotel: '4★ Mərkəzi otel',
        },
      ],
      includes: [{ az: 'Gediş-dönüş aviabilet' }, { az: 'Otel və səhər yeməyi' }],
      excludes: [{ az: 'Şəxsi xərclər' }],
      departureDates: ['2026-06-20'],
      coordinates: { lat: 40.4093, lng: 49.8671, label: 'Bakı çıxışlı' },
      featured: false,
      status: 'published',
      isDeleted: false,
      seo: {
        title: { az: '' },
        description: { az: '' },
      },
    }
  );
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.az.trim()) {
      setErr('Azərbaycan dilində tur adı mütləqdir.');
      return;
    }
    const safeSlug = form.slug.trim() || slugifyAz(form.title.az);

    await onSave({
      ...form,
      slug: safeSlug || form.id,
      country: form.country || form.destination.az || 'Xarici',
    });
    onClose();
  };

  const addDay = () => {
    const nextDay = Math.max(0, ...form.itinerary.map((d) => d.day)) + 1;
    setForm((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        {
          day: nextDay,
          title: { az: `Gün ${nextDay} proqramı` },
          description: { az: '' },
          meals: 'Səhər yeməyi',
          hotel: '',
        },
      ],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#17152d]/70 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-4xl bg-white rounded-2xl overlay-shadow max-h-[92vh] flex flex-col overflow-hidden"
      >
        <div className="bg-[#17152d] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {tour ? 'Turu Redaktə Et' : 'Yeni Tur Əlavə Et'}
            </h2>
            <p className="text-xs text-white/65">Çoxdilli redaktor (AZ mütləq, EN/RU/TR opsional)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Language Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#17152d]/10">
            <div className="flex items-center gap-1.5">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLang(l.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    lang === l.id
                      ? 'bg-[#119ec0] text-white'
                      : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="tour-status" className="text-xs font-semibold text-[#8a88a0]">
                Status:
              </label>
              <BrandSelect
                id="tour-status"
                variant="compact"
                align="right"
                className="min-w-[140px]"
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val as PublishStatus })}
                options={[
                  { value: 'published', label: 'Dərc olunub' },
                  { value: 'draft', label: 'Qaralama' },
                  { value: 'scheduled', label: 'Planlaşdırılıb' },
                ]}
              />
            </div>
          </div>

          {err && <p className="text-xs font-semibold text-[#119ec0]">{err}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">
                Tur adı ({lang.toUpperCase()}) *
              </label>
              <input
                type="text"
                value={form.title[lang] || ''}
                onChange={(e) =>
                  setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })
                }
                placeholder="Məs: Klassik İtaliya Turu"
                className="input-brand w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">
                İstiqamət ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={form.destination[lang] || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    destination: { ...form.destination, [lang]: e.target.value },
                  })
                }
                placeholder="Məs: İtaliya"
                className="input-brand w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">Kateqoriya</label>
              <BrandSelect
                variant="field"
                value={form.categoryId}
                onChange={(val) => setForm({ ...form, categoryId: val })}
                options={categories.map((c) => ({ value: c.id, label: c.name.az }))}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">URL Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="avtomatik-yaradilir"
                className="input-brand w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Numeric Pricing & Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">Qiymət (₼)</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">Köhnə qiymət (₼)</label>
              <input
                type="number"
                value={form.originalPrice || 0}
                onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) || undefined })}
                className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">Gün sayı</label>
              <input
                type="number"
                min={1}
                value={form.durationDays}
                onChange={(e) =>
                  setForm({
                    ...form,
                    durationDays: Number(e.target.value),
                    durationNights: Math.max(0, Number(e.target.value) - 1),
                  })
                }
                className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">Otel (★)</label>
              <BrandSelect
                variant="field"
                align="right"
                value={String(form.hotelStars)}
                onChange={(val) => setForm({ ...form, hotelStars: Number(val) as 3 | 4 | 5 })}
                options={[
                  { value: '5', label: '5★ Lüks' },
                  { value: '4', label: '4★ Premium' },
                  { value: '3', label: '3★ Standart' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">
                Mövcud yer (opsional)
              </label>
              <input
                type="number"
                min={0}
                value={form.availableSpots ?? ''}
                placeholder={`Maks: ${form.groupSizeMax}`}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({
                    ...form,
                    availableSpots: val === '' ? null : Math.max(0, Number(val)),
                  });
                }}
                className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Summary & Rich Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">
                Qısa təsvir ({lang.toUpperCase()})
              </label>
              <textarea
                rows={2}
                value={form.summary[lang] || ''}
                onChange={(e) =>
                  setForm({ ...form, summary: { ...form.summary, [lang]: e.target.value } })
                }
                className="input-brand w-full px-3.5 py-2 text-sm resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17152d] mb-1">
                Ətraflı məzmun ({lang.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={form.description[lang] || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: { ...form.description, [lang]: e.target.value },
                  })
                }
                className="input-brand w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Media Picker */}
          <div>
            <label className="block text-xs font-semibold text-[#17152d] mb-2">
              Əsas şəkil (Media kitabxanasından seçin)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setForm({ ...form, coverImage: m.url })}
                  className={`rounded-xl overflow-hidden border-2 aspect-square cursor-pointer ${
                    form.coverImage === m.url ? 'border-[#119ec0]' : 'border-transparent'
                  }`}
                >
                  <img src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Itinerary Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#17152d]">
                Marşrut Qurucusu ({form.itinerary.length} gün)
              </h3>
              <button
                type="button"
                onClick={addDay}
                className="px-3 py-1.5 rounded-xl bg-[#119ec0]/12 text-[#119ec0] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Gün əlavə et
              </button>
            </div>
            <div className="space-y-2.5">
              {form.itinerary.map((day, idx) => (
                <div
                  key={`${idx}-${day.day}`}
                  className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#119ec0]">Gün {idx + 1}</span>
                    {form.itinerary.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            itinerary: form.itinerary
                              .filter((_, i) => i !== idx)
                              .map((d, nextIdx) => ({ ...d, day: nextIdx + 1 })),
                          })
                        }
                        className="text-xs text-[#8a88a0] hover:text-[#17152d] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={day.title[lang] || ''}
                    onChange={(e) => {
                      const next = [...form.itinerary];
                      next[idx] = { ...day, title: { ...day.title, [lang]: e.target.value } };
                      setForm({ ...form, itinerary: next });
                    }}
                    placeholder="Günün başlığı"
                    className="input-brand w-full px-3 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={day.description[lang] || ''}
                    onChange={(e) => {
                      const next = [...form.itinerary];
                      next[idx] = {
                        ...day,
                        description: { ...day.description, [lang]: e.target.value },
                      };
                      setForm({ ...form, itinerary: next });
                    }}
                    placeholder="Günün təsviri"
                    className="input-brand w-full px-3 py-1.5 text-xs resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* SEO Fields */}
          <div className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
              SEO Məlumatları ({lang.toUpperCase()})
            </h3>
            <input
              type="text"
              value={form.seo?.title[lang] || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  seo: {
                    title: { ...(form.seo?.title || { az: '' }), [lang]: e.target.value },
                    description: form.seo?.description || { az: '' },
                  },
                })
              }
              placeholder="Meta Başlıq (30–60 simvol)"
              className="input-brand w-full px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={form.seo?.description[lang] || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  seo: {
                    title: form.seo?.title || { az: '' },
                    description: {
                      ...(form.seo?.description || { az: '' }),
                      [lang]: e.target.value,
                    },
                  },
                })
              }
              placeholder="Meta Təsvir (120–160 simvol)"
              className="input-brand w-full px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-[#fcf8ff] border-t border-[#17152d]/10 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#17152d]/15 text-sm font-semibold text-[#17152d] cursor-pointer"
          >
            Ləğv et
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Yadda saxla
          </button>
        </div>
      </form>
    </div>
  );
};

export const PostEditorModal: React.FC<{
  post: BlogPost | null;
  categories: Category[];
  media: MediaAsset[];
  onClose: () => void;
  onSave: (post: BlogPost) => Promise<void>;
}> = ({ post, categories, media, onClose, onSave }) => {
  const [lang, setLang] = useState<Locale>('az');
  const [form, setForm] = useState<BlogPost>(
    post || {
      id: createSafeId('post'),
      slug: '',
      categoryId: categories[0]?.id || 'cat-avropa',
      title: { az: '', en: '', ru: '', tr: '' },
      excerpt: { az: '', en: '', ru: '', tr: '' },
      content: { az: '', en: '', ru: '', tr: '' },
      coverImage: media[0]?.url || '',
      author: 'Nərmin Əliyeva',
      authorRole: 'Baş Viza Eksperti',
      publishedAt: new Date().toISOString().slice(0, 10),
      readingTimeMin: 5,
      tags: ['Səyahət'],
      status: 'published',
      isDeleted: false,
    }
  );
  const [tagsInput, setTagsInput] = useState((post?.tags || ['Səyahət']).join(', '));

  const appendFormatting = (snippet: string) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [lang]: `${prev.content[lang] || ''}${snippet}`,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.az.trim()) return;
    const slug = form.slug.trim() || slugifyAz(form.title.az);
    await onSave({
      ...form,
      slug: slug || form.id,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#17152d]/70 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-3xl bg-white rounded-2xl overlay-shadow max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="bg-[#17152d] text-white px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {post ? 'Bloq Yazısını Redaktə Et' : 'Yeni Bloq Yazısı'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLang(l.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    lang === l.id
                      ? 'bg-[#119ec0] text-white'
                      : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <BrandSelect
              variant="compact"
              align="right"
              className="min-w-[140px]"
              value={form.status}
              onChange={(val) => setForm({ ...form, status: val as PublishStatus })}
              options={[
                { value: 'published', label: 'Dərc olunub' },
                { value: 'draft', label: 'Qaralama' },
                { value: 'scheduled', label: 'Planlaşdırılıb' },
              ]}
            />
          </div>

          <input
            type="text"
            required
            value={form.title[lang] || ''}
            onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })}
            placeholder={`Məqalə başlığı (${lang.toUpperCase()}) *`}
            className="input-brand w-full px-3.5 py-2.5 text-sm font-semibold"
          />

          <textarea
            rows={2}
            value={form.excerpt[lang] || ''}
            onChange={(e) =>
              setForm({ ...form, excerpt: { ...form.excerpt, [lang]: e.target.value } })
            }
            placeholder={`Qısa xülasə (${lang.toUpperCase()})`}
            className="input-brand w-full px-3.5 py-2 text-sm resize-none"
          />

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 bg-[#fcf8ff] border border-[#17152d]/10 rounded-xl p-1.5">
              <button
                type="button"
                onClick={() => appendFormatting('\n\nAlt başlıq:\n')}
                className="p-1.5 rounded-lg hover:bg-[#119ec0]/15 text-[#17152d] cursor-pointer"
                title="Başlıq"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => appendFormatting(' **vurğulanmış mətn** ')}
                className="p-1.5 rounded-lg hover:bg-[#119ec0]/15 text-[#17152d] cursor-pointer"
                title="Qalın"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => appendFormatting('\n• Siyahı bəndi')}
                className="p-1.5 rounded-lg hover:bg-[#119ec0]/15 text-[#17152d] cursor-pointer"
                title="Siyahı"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={6}
              value={form.content[lang] || ''}
              onChange={(e) =>
                setForm({ ...form, content: { ...form.content, [lang]: e.target.value } })
              }
              placeholder={`Məqalə mətni (${lang.toUpperCase()})`}
              className="input-brand w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Teqlər (vergüllə ayırın)"
              className="input-brand w-full px-3.5 py-2 text-sm"
            />
            <BrandSelect
              variant="field"
              value={form.categoryId}
              onChange={(val) => setForm({ ...form, categoryId: val })}
              options={categories.map((c) => ({ value: c.id, label: c.name.az }))}
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-[#fcf8ff] border-t border-[#17152d]/10 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#17152d]/15 text-sm font-semibold cursor-pointer"
          >
            Ləğv et
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#119ec0] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Dərc et / Yadda saxla
          </button>
        </div>
      </form>
    </div>
  );
};
