import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatTZS } from '../data/defaults';
import { Order, Product } from '../types/mtunzaafya';

interface TestimonialsModalProps {
  product: Product | null;
  onClose: () => void;
}

export function TestimonialsModal({
  product,
  onClose,
}: TestimonialsModalProps) {
  const { getTestimonialsForCategory, t, language } = useStore();

  if (!product) return null;

  const categoryList = getTestimonialsForCategory(product.category);
  const testimonials =
    categoryList.length > 0 ? categoryList : product.testimonials || [];

  const titlePrefix = language === 'en' ? 'Testimonials' : 'Shuhuda';

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${titlePrefix} — ${product.name}`}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
          <div>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {titlePrefix} — {product.name}
            </h3>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {t.testimonialsModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {testimonials.length > 0 ? (
            testimonials.map((item, idx) => (
              <div
                key={item.id || `${product.id}-t-${idx}`}
                className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5"
              >
                {item.text && (
                  <p className="font-body text-body-md text-light-on-surface">
                    &ldquo;{item.text}&rdquo;
                  </p>
                )}

                {item.mediaType === 'image' && item.mediaUrl && (
                  <img
                    src={item.mediaUrl}
                    alt={`${titlePrefix} — ${item.author}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full max-h-64 object-cover rounded-lg border border-light-outline-variant"
                  />
                )}

                {item.mediaType === 'video' && item.mediaUrl && (
                  <video
                    src={item.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-64 rounded-lg bg-black"
                  />
                )}

                {item.mediaType === 'audio' && item.mediaUrl && (
                  <div className="p-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-title-md text-light-primary"
                      aria-hidden="true"
                    >
                      graphic_eq
                    </span>
                    <audio
                      src={item.mediaUrl}
                      controls
                      preload="metadata"
                      className="w-full h-9"
                    />
                  </div>
                )}

                <p className="font-label text-label-sm text-light-primary">
                  — {item.author}
                </p>
              </div>
            ))
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.noTestimonialsYet}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

interface TrackerModalProps {
  open: boolean;
  initialTicket?: string;
  onClose: () => void;
}

export function TrackerModal({
  open,
  initialTicket,
  onClose,
}: TrackerModalProps) {
  const { trackOrderOnline, lastTicket, t, language } = useStore();
  const [ticketCode, setTicketCode] = useState('');
  const [searched, setSearched] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [foundOrder, setFoundOrder] = useState<Order | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const seed = initialTicket || lastTicket || '';
    setTicketCode(seed);
    if (seed) {
      setIsChecking(true);
      void trackOrderOnline(seed).then((res) => {
        if (!active) return;
        setFoundOrder(res);
        setSearched(true);
        setIsChecking(false);
      });
    } else {
      setFoundOrder(undefined);
      setSearched(false);
      setIsChecking(false);
    }
    return () => {
      active = false;
    };
  }, [open, initialTicket, lastTicket, trackOrderOnline]);

  if (!open) return null;

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;
    setIsChecking(true);
    const res = await trackOrderOnline(ticketCode);
    setFoundOrder(res);
    setSearched(true);
    setIsChecking(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.trackerModalTitle}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {t.trackerModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleCheck} className="flex gap-2">
          <input
            type="text"
            value={ticketCode}
            onChange={(e) => setTicketCode(e.target.value)}
            placeholder={t.trackerPlaceholder}
            className="flex-1 px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-mono text-mono-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={isChecking}
            className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isChecking ? '...' : t.checkBtn}
          </button>
        </form>

        <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
          {isChecking ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {language === 'en' ? 'Checking ticket...' : 'Inahakiki tiketi...'}
            </p>
          ) : !searched ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.trackerHint}
            </p>
          ) : !foundOrder ? (
            <p className="font-body text-body-md text-light-error">
              {language === 'en' ? 'Ticket' : 'Tiketi'}{' '}
              {ticketCode.trim().toUpperCase()} {t.ticketNotFound}
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <span
                className={`self-start px-3 py-1 rounded-full font-label text-label-sm ${
                  foundOrder.status === 'Imeidhinishwa'
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-variant text-light-primary'
                }`}
              >
                {foundOrder.status === 'Imeidhinishwa'
                  ? t.orderApprovedBadge
                  : t.orderPendingBadge}
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                <span className="font-mono">{foundOrder.ticket}</span> —{' '}
                {foundOrder.items}
              </p>
              <p className="font-mono text-label-sm text-light-primary tabular-nums">
                {t.totalLabel}: {formatTZS(foundOrder.total)}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t.transportLabel}: {foundOrder.transport} ({foundOrder.location})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

