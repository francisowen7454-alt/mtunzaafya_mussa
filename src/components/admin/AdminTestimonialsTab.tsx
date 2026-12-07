import { Reorder, useDragControls } from 'motion/react';
import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  ProductCategory,
  Testimonial,
  TestimonialMediaType,
} from '../../types/mtunzaafya';

interface AdminTestimonialsTabProps {
  focusedTestiCategory: ProductCategory | null;
  onFocusCategory: (cat: ProductCategory) => void;
}

export function AdminTestimonialsTab({
  focusedTestiCategory,
  onFocusCategory,
}: AdminTestimonialsTabProps) {
  const {
    language,
    t,
    getTestimonialsForCategory,
    upsertCategoryTestimonial,
    deleteCategoryTestimonial,
    reorderCategoryTestimonials,
    uploadMediaFile,
  } = useStore();
  const isEn = language === 'en';

  const kisukariTestiList = getTestimonialsForCategory('Kisukari');
  const pressureTestiList = getTestimonialsForCategory('Pressure');

  return (
    <section className="flex flex-col gap-6">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {t.manageTestimonialsTitle}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t.manageTestimonialsDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#testi-kisukari"
            onClick={() => onFocusCategory('Kisukari')}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
              focusedTestiCategory === 'Kisukari'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-low text-light-primary border-light-outline-variant hover:bg-light-surface-variant'
            }`}
          >
            {t.kisukariSectionLabel} ({kisukariTestiList.length})
          </a>
          <a
            href="#testi-pressure"
            onClick={() => onFocusCategory('Pressure')}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
              focusedTestiCategory === 'Pressure'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-low text-light-primary border-light-outline-variant hover:bg-light-surface-variant'
            }`}
          >
            {t.pressureSectionLabel} ({pressureTestiList.length})
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <CategoryTestimonialsSection
          id="testi-kisukari"
          category="Kisukari"
          title={t.kisukariSectionLabel}
          subtitle={t.kisukariTestiNote}
          icon="bloodtype"
          highlighted={focusedTestiCategory === 'Kisukari'}
          testimonials={kisukariTestiList}
          onSave={(testimonial) =>
            upsertCategoryTestimonial('Kisukari', testimonial)
          }
          onDelete={(testiId) =>
            deleteCategoryTestimonial('Kisukari', testiId)
          }
          onReorder={(ordered) =>
            reorderCategoryTestimonials('Kisukari', ordered)
          }
          uploadMediaFile={uploadMediaFile}
          isEn={isEn}
        />

        <CategoryTestimonialsSection
          id="testi-pressure"
          category="Pressure"
          title={t.pressureSectionLabel}
          subtitle={t.pressureTestiNote}
          icon="favorite"
          highlighted={focusedTestiCategory === 'Pressure'}
          testimonials={pressureTestiList}
          onSave={(testimonial) =>
            upsertCategoryTestimonial('Pressure', testimonial)
          }
          onDelete={(testiId) =>
            deleteCategoryTestimonial('Pressure', testiId)
          }
          onReorder={(ordered) =>
            reorderCategoryTestimonials('Pressure', ordered)
          }
          uploadMediaFile={uploadMediaFile}
          isEn={isEn}
        />
      </div>
    </section>
  );
}

interface CategoryTestimonialsSectionProps {
  id: string;
  category: ProductCategory;
  title: string;
  subtitle: string;
  icon: string;
  highlighted: boolean;
  testimonials: Testimonial[];
  onSave: (testimonial: Testimonial) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (orderedTestimonials: Testimonial[]) => Promise<void>;
  uploadMediaFile: (file: File, prefix?: string) => Promise<string>;
  isEn: boolean;
}

function CategoryTestimonialsSection({
  id,
  category,
  title,
  subtitle,
  icon,
  highlighted,
  testimonials,
  onSave,
  onDelete,
  onReorder,
  uploadMediaFile,
  isEn,
}: CategoryTestimonialsSectionProps) {
  const { t } = useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [mediaType, setMediaType] = useState<TestimonialMediaType>('none');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [savedMsg, setSavedMsg] = useState(false);
  const [orderSavedMsg, setOrderSavedMsg] = useState(false);

  const flashOrderSaved = () => {
    setOrderSavedMsg(true);
    window.setTimeout(() => setOrderSavedMsg(false), 1800);
  };

  const handleReorderList = async (nextList: Testimonial[]) => {
    setMediaError('');
    try {
      await onReorder(nextList);
      flashOrderSaved();
    } catch (err) {
      setMediaError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save order.'
            : 'Imeshindwa kuhifadhi mpangilio.'
      );
    }
  };

  const handleMoveToRank = async (fromIndex: number, toIndex: number) => {
    if (
      toIndex < 0 ||
      toIndex >= testimonials.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const copy = [...testimonials];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    await handleReorderList(copy);
  };

  const resetForm = () => {
    setEditingId(null);
    setAuthor('');
    setText('');
    setMediaType('none');
    setMediaUrl('');
    setMediaError('');
  };

  const startEdit = (item: Testimonial) => {
    setEditingId(item.id);
    setAuthor(item.author);
    setText(item.text);
    setMediaType(item.mediaType || 'none');
    setMediaUrl(item.mediaUrl || '');
    setMediaError('');
  };

  const handleMediaFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video' | 'audio'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaError('');
    setIsUploading(true);
    try {
      const url = await uploadMediaFile(
        file,
        `testi-${category.toLowerCase()}-${kind}`
      );
      setMediaType(kind);
      setMediaUrl(url);
    } catch (err) {
      setMediaError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to upload media file.'
            : 'Imeshindwa kupakia faili.'
      );
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !mediaUrl) {
      setMediaError(
        isEn
          ? 'Enter testimonial text or upload a photo, audio, or video.'
          : 'Andika ujumbe wa shuhuda au pakia picha, sauti, au video.'
      );
      return;
    }
    setMediaError('');
    setIsSaving(true);
    try {
      const payload: Testimonial = {
        id: editingId || `t-${category.toLowerCase()}-${Date.now()}`,
        author: author.trim(),
        text: text.trim(),
        mediaType: mediaUrl ? mediaType : 'none',
        mediaUrl: mediaUrl || undefined,
      };
      await onSave(payload);
      resetForm();
      setSavedMsg(true);
      window.setTimeout(() => setSavedMsg(false), 2500);
    } catch (err) {
      setMediaError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save testimonial.'
            : 'Imeshindwa kuhifadhi shuhuda.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id={id}
      className={`bg-light-surface-container-lowest rounded-lg p-6 flex flex-col gap-5 border ${
        highlighted
          ? 'border-light-primary ring-1 ring-light-primary'
          : 'border-light-outline-variant'
      }`}
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-light-outline-variant">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {icon}
            </span>
          </div>
          <div>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {title}
            </h3>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {subtitle}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-label-sm tabular-nums shrink-0">
          {testimonials.length}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3.5"
      >
        <p className="font-label text-label-lg text-light-primary">
          {editingId
            ? isEn
              ? `Edit ${category} Testimonial`
              : `Hariri Shuhuda ya ${category}`
            : isEn
              ? `Add New ${category} Testimonial`
              : `Ongeza Shuhuda Mpya ya ${category}`}
        </p>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface">
            {isEn ? 'Patient Name & City' : 'Jina la Mteja & Mkoa'}
          </span>
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={t.authorPlaceholder}
            className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface">
            {isEn
              ? 'Testimonial Text (Optional if media attached)'
              : 'Maoni / Ujumbe wa Shuhuda (Hiari kama kuna picha/sauti/video)'}
          </span>
          <textarea
            rows={3}
            required={!mediaUrl}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.testimonialTextPlaceholder}
            className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
          />
        </label>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-sm text-light-on-surface">
            {t.uploadMediaHint}
          </span>
          <div className="grid grid-cols-3 gap-2">
            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm cursor-pointer hover:bg-light-surface-variant">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                image
              </span>
              <span>{t.photoBtn}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleMediaFile(e, 'image')}
                className="sr-only"
              />
            </label>

            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm cursor-pointer hover:bg-light-surface-variant">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                videocam
              </span>
              <span>{t.videoBtn}</span>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleMediaFile(e, 'video')}
                className="sr-only"
              />
            </label>

            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm cursor-pointer hover:bg-light-surface-variant">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                mic
              </span>
              <span>{t.audioBtn}</span>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleMediaFile(e, 'audio')}
                className="sr-only"
              />
            </label>
          </div>

          {isUploading && (
            <p className="font-label text-label-sm text-light-primary">
              {t.uploadingFile}
            </p>
          )}

          {mediaError && (
            <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
              {mediaError}
            </p>
          )}

          {mediaUrl && (
            <div className="flex flex-col gap-2 pt-1">
              {mediaType === 'image' && (
                <img
                  src={mediaUrl}
                  alt={author || category}
                  className="w-full max-h-40 object-cover rounded border border-light-outline-variant"
                />
              )}
              {mediaType === 'video' && (
                <video
                  src={mediaUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-44 rounded bg-black"
                />
              )}
              {mediaType === 'audio' && (
                <audio
                  src={mediaUrl}
                  controls
                  preload="metadata"
                  className="w-full"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setMediaType('none');
                  setMediaUrl('');
                }}
                className="self-start font-label text-label-sm text-light-error underline cursor-pointer"
              >
                {t.removeMedia}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={isUploading || isSaving}
            className="flex-1 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {isSaving
              ? isEn
                ? 'Saving...'
                : 'Inahifadhi...'
              : editingId
                ? t.updateTestimonialBtn
                : t.saveTestimonialBtn}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm cursor-pointer"
            >
              {t.cancelBtn}
            </button>
          )}
        </div>

        {savedMsg && (
          <p className="font-label text-label-sm text-light-secondary">
            {isEn
              ? `Saved! Appears on all ${category} programs.`
              : `Imehifadhiwa! Inaonekana kwenye huduma zote za ${category}.`}
          </p>
        )}
      </form>

      <div className="flex flex-col gap-3">
        {testimonials.length > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="font-body text-label-sm text-light-on-surface-variant flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-body-md text-light-primary"
                aria-hidden="true"
              >
                drag_indicator
              </span>
              <span>
                {isEn
                  ? 'Drag handle or choose Priority # to set display order (1 = top)'
                  : 'Buruta au chagua Kipaumbele # kupanga mpangilio (1 = ya kwanza)'}
              </span>
            </span>
            {orderSavedMsg && (
              <span className="font-label text-label-sm text-light-secondary">
                {isEn ? 'Order saved!' : 'Mpangilio umehifadhiwa!'}
              </span>
            )}
          </div>
        )}

        {testimonials.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-2">
            {t.noTestimonialsYet}
          </p>
        ) : (
          <Reorder.Group
            axis="y"
            values={testimonials}
            onReorder={(next) => {
              void handleReorderList(next);
            }}
            className="flex flex-col gap-3"
          >
            {testimonials.map((item, idx) => (
              <SortableTestimonialCard
                key={item.id}
                item={item}
                index={idx}
                total={testimonials.length}
                isEn={isEn}
                editBtnLabel={t.editBtn}
                deleteBtnLabel={t.deleteBtn}
                onEdit={() => startEdit(item)}
                onDelete={async () => {
                  setMediaError('');
                  try {
                    await onDelete(item.id);
                    if (editingId === item.id) resetForm();
                  } catch (err) {
                    setMediaError(
                      err instanceof Error
                        ? err.message
                        : isEn
                          ? 'Failed to delete testimonial.'
                          : 'Imeshindwa kufuta shuhuda.'
                    );
                  }
                }}
                onMoveToRank={(targetIndex) =>
                  void handleMoveToRank(idx, targetIndex)
                }
              />
            ))}
          </Reorder.Group>
        )}
      </div>
    </div>
  );
}

interface SortableTestimonialCardProps {
  item: Testimonial;
  index: number;
  total: number;
  isEn: boolean;
  editBtnLabel: string;
  deleteBtnLabel: string;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onMoveToRank: (targetIndex: number) => void;
}

function SortableTestimonialCard({
  item,
  index,
  total,
  isEn,
  editBtnLabel,
  deleteBtnLabel,
  onEdit,
  onDelete,
  onMoveToRank,
}: SortableTestimonialCardProps) {
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={dragControls}
      whileDrag={{
        scale: 1.015,
        boxShadow: '0 10px 25px -5px rgba(0, 81, 22, 0.18)',
        zIndex: 20,
      }}
      className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5 select-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/60">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => dragControls.start(e)}
            title={isEn ? 'Drag to reorder' : 'Buruta kubadilisha nafasi'}
            aria-label={isEn ? 'Drag to reorder' : 'Buruta kubadilisha nafasi'}
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-variant cursor-grab active:cursor-grabbing touch-none"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              drag_indicator
            </span>
          </button>

          <label className="inline-flex items-center gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {isEn ? 'Priority:' : 'Kipaumbele:'}
            </span>
            <select
              value={index}
              onChange={(e) => onMoveToRank(Number(e.target.value))}
              aria-label={
                isEn
                  ? `Priority rank for ${item.author}`
                  : `Nafasi ya kipaumbele kwa ${item.author}`
              }
              className="px-2 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-primary tabular-nums cursor-pointer"
            >
              {Array.from({ length: total }, (_, rankIdx) => (
                <option key={rankIdx} value={rankIdx}>
                  #{rankIdx + 1}
                  {rankIdx === 0 ? (isEn ? ' (Top)' : ' (Kwanza)') : ''}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMoveToRank(index - 1)}
            title={isEn ? 'Move up' : 'Pandisha juu'}
            aria-label={isEn ? 'Move up' : 'Pandisha juu'}
            className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-variant cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_upward
            </span>
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMoveToRank(index + 1)}
            title={isEn ? 'Move down' : 'Shusha chini'}
            aria-label={isEn ? 'Move down' : 'Shusha chini'}
            className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-variant cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_downward
            </span>
          </button>
        </div>
      </div>

      <div className="flex items-start justify-between gap-3 select-text">
        <div>
          <p className="font-label text-label-lg text-light-primary">
            {item.author}
          </p>
          {item.text && (
            <p className="font-body text-body-md text-light-on-surface mt-1">
              &ldquo;{item.text}&rdquo;
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
          >
            {editBtnLabel}
          </button>
          <button
            type="button"
            onClick={() => void onDelete()}
            className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm cursor-pointer"
          >
            {deleteBtnLabel}
          </button>
        </div>
      </div>

      {item.mediaType === 'image' && item.mediaUrl && (
        <img
          src={item.mediaUrl}
          alt={item.author}
          loading="lazy"
          decoding="async"
          className="w-full max-h-48 object-cover rounded border border-light-outline-variant"
        />
      )}
      {item.mediaType === 'video' && item.mediaUrl && (
        <video
          src={item.mediaUrl}
          controls
          playsInline
          preload="metadata"
          className="w-full max-h-52 rounded bg-black"
        />
      )}
      {item.mediaType === 'audio' && item.mediaUrl && (
        <audio
          src={item.mediaUrl}
          controls
          preload="metadata"
          className="w-full"
        />
      )}
    </Reorder.Item>
  );
}
