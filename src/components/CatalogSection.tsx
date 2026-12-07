import { motion } from 'motion/react';
import { useState } from 'react';
import { formatTZS, getLocalizedProductFields } from '../data/defaults';
import { useStore } from '../context/StoreContext';
import { Product, ProductCategory } from '../types/mtunzaafya';
import { SafeImage } from './SafeImage';

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onBuyNow: (productId: string) => void;
  onOpenTestimonials: (product: Product) => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function CatalogSection({
  searchQuery,
  onSearchChange,
  onBuyNow,
  onOpenTestimonials,
}: CatalogSectionProps) {
  const { products, addToCart, getTestimonialsForCategory, t, language } =
    useStore();
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const query = searchQuery.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const localized = getLocalizedProductFields(p, language);
    const matchSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      localized.name.toLowerCase().includes(query) ||
      localized.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchSearch;
  });

  const categoriesToRender: ProductCategory[] = ['Kisukari', 'Pressure'];

  const handleAddToCart = (id: string) => {
    addToCart(id);
    setJustAddedId(id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === id ? null : curr));
    }, 1400);
  };

  return (
    <section
      id="kituo-huduma"
      className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-7 sm:gap-8"
    >
      {/* Mobile Search Input */}
      <div className="md:hidden">
        <label className="relative flex items-center w-full">
          <span
            aria-hidden="true"
            className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-title-md"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>
      </div>

      {/* Care Program Sections */}
      <div className="flex flex-col gap-10 sm:gap-12">
        {categoriesToRender.map((cat) => {
          const items = filtered.filter((p) => p.category === cat);
          if (items.length === 0) return null;

          const title =
            cat === 'Kisukari' ? t.categoryKisukari : t.categoryPressure;
          const catTestimonials = getTestimonialsForCategory(cat);

          return (
            <div key={cat} id={`cat-${cat.toLowerCase()}`} className="flex flex-col gap-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {title}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {items.map((item, idx) => {
                  const localized = getLocalizedProductFields(item, language);
                  const testis =
                    catTestimonials.length > 0
                      ? catTestimonials
                      : item.testimonials || [];
                  const firstTesti = testis[0];
                  const isAdded = justAddedId === item.id;

                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      whileHover={{ y: -4 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(idx * 0.06, 0.24),
                        ease: EASE_OUT,
                      }}
                      className="group h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-state-change hover:border-light-primary"
                    >
                      <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                        <SafeImage
                          src={item.image}
                          alt={localized.name}
                          fallbackLabel={localized.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 py-2.5 flex items-center justify-between gap-2 text-white">
                          <span className="font-label text-label-sm">
                            {localized.duration}
                          </span>
                          {localized.badge && (
                            <span className="font-label text-label-sm text-white/90">
                              {localized.badge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                        <div className="flex flex-col gap-2.5">
                          <h4 className="font-headline text-title-lg text-light-on-surface">
                            {localized.name}
                          </h4>
                          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                            {localized.description}
                          </p>
                          {firstTesti && (
                            <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-label text-label-sm text-light-primary">
                                  {t.customerTestimonial}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onOpenTestimonials(item)}
                                  className="font-label text-label-sm text-light-secondary underline cursor-pointer hover:text-light-primary"
                                >
                                  {t.readAll} ({testis.length})
                                </button>
                              </div>
                              <p className="font-body text-label-sm text-light-on-surface-variant">
                                {firstTesti.text ? (
                                  <>
                                    &ldquo;{firstTesti.text}&rdquo; —{' '}
                                    {firstTesti.author}
                                  </>
                                ) : (
                                  <>— {firstTesti.author}</>
                                )}
                              </p>
                              {firstTesti.mediaType === 'image' &&
                                firstTesti.mediaUrl && (
                                  <img
                                    src={firstTesti.mediaUrl}
                                    alt={`${t.customerTestimonial} — ${firstTesti.author}`}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-28 object-cover rounded border border-light-outline-variant"
                                  />
                                )}
                              {firstTesti.mediaType === 'video' &&
                                firstTesti.mediaUrl && (
                                  <video
                                    src={firstTesti.mediaUrl}
                                    controls
                                    playsInline
                                    preload="metadata"
                                    className="w-full max-h-36 rounded bg-black"
                                  />
                                )}
                              {firstTesti.mediaType === 'audio' &&
                                firstTesti.mediaUrl && (
                                  <audio
                                    src={firstTesti.mediaUrl}
                                    controls
                                    preload="metadata"
                                    className="w-full h-8"
                                  />
                                )}
                            </div>
                          )}
                        </div>

                        <footer className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono text-title-lg text-light-primary tabular-nums">
                              {formatTZS(item.price)}
                            </span>
                            <span className="font-label text-label-sm text-light-secondary">
                              {t.inStock}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            <button
                              type="button"
                              onClick={() => onBuyNow(item.id)}
                              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
                            >
                              <span>{t.buyNow}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAddToCart(item.id)}
                              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                                isAdded
                                  ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary'
                                  : 'bg-light-surface-container-low text-light-primary border-light-outline-variant hover:bg-light-surface-variant'
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                {isAdded ? 'check' : 'add_circle_outline'}
                              </span>
                              <span>
                                {isAdded ? t.addedToCart : t.addToCart}
                              </span>
                            </button>
                          </div>
                        </footer>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-12 text-center bg-light-surface-container-lowest border border-light-outline-variant rounded-lg flex flex-col items-center gap-3">
            <p className="font-body text-body-lg text-light-on-surface-variant">
              {t.noProductsFound}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-variant cursor-pointer"
              >
                {t.showAllPackages}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
