import React, { useEffect, useState } from 'react';
import {
  COUNTRIES,
  formatTZS,
  INTL_TRANSPORTS,
  TZ_REGIONS,
  TZ_REGIONS_DISTRICTS,
  TZ_TRANSPORT_GROUPS,
} from '../data/defaults';
import { useStore } from '../context/StoreContext';
import { Order } from '../types/mtunzaafya';
import { compressImageFile } from '../utils/compressImage';
import { analyzePaymentScreenshot } from '../utils/receiptDetector';
import { SafeImage } from './SafeImage';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenTrackerWithTicket: (ticket: string) => void;
}

export function CartCheckoutDrawer({
  open,
  onClose,
  onOpenTrackerWithTicket,
}: CartCheckoutDrawerProps) {
  const { cart, paymentConfig, updateCartQty, placeOrder, t, language } =
    useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Tanzania');
  const [region, setRegion] = useState('Dar es Salaam');
  const [district, setDistrict] = useState(
    TZ_REGIONS_DISTRICTS['Dar es Salaam'][0]
  );
  const [tzTransport, setTzTransport] = useState('Bodaboda / Bajaji Delivery');
  const [intlCity, setIntlCity] = useState('');
  const [intlTransport, setIntlTransport] = useState(INTL_TRANSPORTS[0]);

  const [draftOrder, setDraftOrder] = useState<Order | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [isCompressingReceipt, setIsCompressingReceipt] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [cartWarning, setCartWarning] = useState('');
  const [isConfirmedScreenshot, setIsConfirmedScreenshot] = useState(false);

  useEffect(() => {
    const districts = TZ_REGIONS_DISTRICTS[region] || ['Mjini'];
    setDistrict(districts[0]);
  }, [region]);

  useEffect(() => {
    if (open && step === 4 && cart.length > 0) {
      setStep(1);
    }
  }, [open, cart.length, step]);

  if (!open) return null;

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const districts = TZ_REGIONS_DISTRICTS[region] || ['Mjini'];

  const stepLabels: Record<1 | 2 | 3 | 4, string> = {
    1: t.step1Label,
    2: t.step2Label,
    3: t.step3Label,
    4: t.step4Label,
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setCartWarning(t.cartWarningEmpty);
      return;
    }
    setCartWarning('');

    const isTZ = country === 'Tanzania';
    const locationStr = isTZ
      ? `${country}, Mkoa wa ${region}, Wilaya ya ${district || 'Mjini'}`
      : `${country}, ${intlCity.trim() || 'Mji'}`;
    const transport = isTZ ? tzTransport : intlTransport;
    const ticket = 'MTA-2026-' + Math.floor(1000 + Math.random() * 9000);

    const draft: Order = {
      ticket,
      name: name.trim(),
      phone: phone.trim(),
      country,
      location: locationStr,
      transport,
      items: cart
        .map((c) => {
          const cleanName =
            c.id === 'kisukari-1' || c.id === 'kisukari-2' || c.id === 'kisukari-3'
              ? language === 'en' ? 'Diabetes' : 'Kisukari'
              : c.id === 'pressure-1' || c.id === 'pressure-2' || c.id === 'pressure-3'
                ? language === 'en' ? 'Blood Pressure' : 'Pressure'
                : c.name;
          return `${c.qty}x ${cleanName}`;
        })
        .join(', '),
      total: totalPrice,
      status: 'Inasubiri Uthibitisho',
      createdAt: new Date().toLocaleString(),
    };
    setDraftOrder(draft);
    setStep(2);
  };

  const handleScreenshotChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCheckoutError('');
    setIsCompressingReceipt(true);
    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Invalid image type');
      }
      if (file.size < 35 * 1024) {
        throw new Error('Ordinary image too small');
      }
      const dataUrl = await compressImageFile(file, 1280, 0.8);
      if (!dataUrl || !dataUrl.startsWith('data:image/')) {
        throw new Error('Invalid image');
      }
      const receiptImage = new Image();
      receiptImage.src = dataUrl;
      await new Promise<void>((resolve, reject) => {
        receiptImage.onload = () => resolve();
        receiptImage.onerror = () => reject(new Error('Invalid image'));
      });
      const detector = analyzePaymentScreenshot(
        receiptImage.naturalWidth,
        receiptImage.naturalHeight,
        file.size
      );
      if (!detector.ok) {
        throw new Error(
          detector.reason === 'too-small'
            ? 'Ordinary image too small'
            : detector.reason === 'low-resolution'
              ? 'Screenshot resolution too low'
              : 'Screenshot shape invalid'
        );
      }
      setIsConfirmedScreenshot(false);
      setScreenshotDataUrl(dataUrl);
    } catch {
      setScreenshotDataUrl('');
      e.target.value = '';
      setCheckoutError(
        language === 'en'
          ? 'Please upload a clear payment screenshot, not a regular photo.'
          : 'Tafadhali pakia screenshot wazi ya malipo, siyo picha ya kawaida.'
      );
    } finally {
      setIsCompressingReceipt(false);
    }
  };

  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftOrder || isSubmittingOrder || isCompressingReceipt) return;
    if (!screenshotDataUrl) {
      setCheckoutError(
        language === 'en'
          ? 'Please upload a payment screenshot before submitting.'
          : 'Tafadhali pakia screenshot ya malipo kabla ya kutuma.'
      );
      return;
    }
    if (!isConfirmedScreenshot) {
      setCheckoutError(
        language === 'en'
          ? 'Confirm that this is a payment transaction screenshot, not a regular photo.'
          : 'Thibitisha kuwa hii ni screenshot ya muamala wa malipo, siyo picha ya kawaida.'
      );
      return;
    }
    setCheckoutError('');
    setIsSubmittingOrder(true);
    try {
      const finalOrder: Order = {
        ...draftOrder,
        screenshot: screenshotDataUrl || undefined,
        paymentScreenshotConfirmed: isConfirmedScreenshot,
      };
      await Promise.all([
        placeOrder(finalOrder),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]);
      setSubmittedOrder(finalOrder);
      setScreenshotDataUrl('');
      setStep(4);
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : language === 'en'
            ? 'Could not submit your request. Please try again.'
            : 'Imeshindwa kutuma maombi yako. Jaribu tena.'
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === 4) {
      setStep(1);
      setSubmittedOrder(null);
    }
    onClose();
  };

  const waHref = submittedOrder
    ? `https://wa.me/${paymentConfig.whatsapp}?text=${encodeURIComponent(
        language === 'en'
          ? `CARE REQUEST — MTUNZAAFYA ONLINE HEALTH CENTER\nTicket: ${submittedOrder.ticket}\nPatient: ${submittedOrder.name} (${submittedOrder.phone})\nPrograms: ${submittedOrder.items}\nTotal Amount: ${formatTZS(
              submittedOrder.total
            )}\nLocation: ${submittedOrder.location}\nTransport: ${submittedOrder.transport}\nPayment screenshot uploaded. Please verify.`
          : `MAOMBI YA HUDUMA — KITUO CHA AFYA MTUNZAAFYA\nTiketi: ${submittedOrder.ticket}\nMteja: ${submittedOrder.name} (${submittedOrder.phone})\nHuduma: ${submittedOrder.items}\nJumla ya Fedha: ${formatTZS(
              submittedOrder.total
            )}\nEneo: ${submittedOrder.location}\nUsafiri: ${submittedOrder.transport}\nScreenshot ya malipo imepakiwa. Tafadhali thibitisha.`
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-end sm:items-stretch justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div
        className="absolute inset-0"
        onClick={handleCloseDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full sm:max-w-lg bg-light-surface-container-lowest max-h-[92vh] sm:max-h-screen sm:min-h-screen rounded-t-xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-light-outline-variant flex flex-col justify-between overflow-y-auto">
        <div className="p-5 sm:p-6 flex flex-col gap-5">
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-title-lg sm:text-headline-md text-light-on-surface">
                {t.cartTitle}
              </h2>
              <p className="font-label text-label-sm text-light-primary">
                {stepLabels[step]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label={t.closeBtn}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Cart Items */}
          {step !== 4 && (
            <>
              <div className="flex flex-col gap-2.5">
                {cart.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant py-2">
                    {t.emptyCart}
                  </p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
                    >
                      <SafeImage
                        src={item.image}
                          alt={
                            item.id?.startsWith('kisukari')
                              ? language === 'en' ? 'Diabetes' : 'Kisukari'
                              : item.id?.startsWith('pressure')
                                ? language === 'en' ? 'Blood Pressure' : 'Pressure'
                                : item.name
                          }
                        className="w-12 h-12 rounded object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {item.id?.startsWith('kisukari')
                            ? language === 'en' ? 'Diabetes' : 'Kisukari'
                            : item.id?.startsWith('pressure')
                              ? language === 'en' ? 'Blood Pressure' : 'Pressure'
                              : item.name}
                        </p>
                        <p className="font-mono text-label-sm text-light-primary tabular-nums">
                          {formatTZS(item.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          aria-label={
                            language === 'en'
                              ? `Decrease ${item.id?.startsWith('kisukari') ? 'Diabetes' : item.id?.startsWith('pressure') ? 'Blood Pressure' : item.name}`
                              : `Punguza ${item.id?.startsWith('kisukari') ? 'Kisukari' : item.id?.startsWith('pressure') ? 'Pressure' : item.name}`
                          }
                          className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center font-label text-label-lg cursor-pointer hover:bg-light-surface-variant"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-mono text-mono-md tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          aria-label={
                            language === 'en'
                              ? `Increase ${item.id?.startsWith('kisukari') ? 'Diabetes' : item.id?.startsWith('pressure') ? 'Blood Pressure' : item.name}`
                              : `Ongeza ${item.id?.startsWith('kisukari') ? 'Kisukari' : item.id?.startsWith('pressure') ? 'Pressure' : item.name}`
                          }
                          className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center font-label text-label-lg cursor-pointer hover:bg-light-surface-variant"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Total Strip */}
              <div className="flex items-center justify-between py-2.5 px-4 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-title text-title-md text-light-on-surface">
                  {t.totalPayment}
                </span>
                <span className="font-mono text-title-lg text-light-primary tabular-nums">
                  {formatTZS(totalPrice)}
                </span>
              </div>
            </>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <form
              onSubmit={handleStep1Submit}
              className="flex flex-col gap-3.5 pt-2 border-t border-light-outline-variant"
            >
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {t.step1Heading}
              </h3>

              {cartWarning && (
                <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
                  {cartWarning}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {t.fullNameLabel}
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {t.phoneWhatsappLabel}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  {t.countryLabel}
                </span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value === 'Nchi Nyingine' && language === 'en'
                        ? 'Other Country (Worldwide)'
                        : c.label}
                    </option>
                  ))}
                </select>
              </label>

              {country === 'Tanzania' ? (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface">
                        {t.regionLabel}
                      </span>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      >
                        {TZ_REGIONS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface">
                        {t.districtLabel}
                      </span>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      >
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {t.transportTzLabel}
                    </span>
                    <select
                      value={tzTransport}
                      onChange={(e) => setTzTransport(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    >
                      {TZ_TRANSPORT_GROUPS.map((grp) => (
                        <optgroup key={grp.label} label={grp.label}>
                          {grp.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {t.cityIntlLabel}
                    </span>
                    <input
                      type="text"
                      required
                      value={intlCity}
                      onChange={(e) => setIntlCity(e.target.value)}
                      placeholder={t.cityIntlPlaceholder}
                      className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {t.transportIntlLabel}
                    </span>
                    <select
                      value={intlTransport}
                      onChange={(e) => setIntlTransport(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    >
                      {INTL_TRANSPORTS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                <span>{t.generateTicketBtn}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && draftOrder && (
            <div className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant">
              <div className="p-4 rounded-lg bg-light-surface-variant border border-light-outline-variant flex items-center justify-between">
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    {t.yourTicketNumber}
                  </p>
                  <p className="font-mono text-headline-md text-light-primary tabular-nums">
                    {draftOrder.ticket}
                  </p>
                </div>
                <span
                  className="material-symbols-outlined text-headline-md text-light-primary"
                  aria-hidden="true"
                >
                  confirmation_number
                </span>
              </div>

              <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {t.verifyInfoTitle}
                </h3>
                <div className="font-body text-body-md text-light-on-surface-variant flex flex-col gap-1">
                  <p>
                    <strong>{t.customerLabel}:</strong> {draftOrder.name} (
                    {draftOrder.phone})
                  </p>
                  <p>
                    <strong>{t.locationLabel}:</strong> {draftOrder.location}
                  </p>
                  <p>
                    <strong>{t.transportLabel}:</strong> {draftOrder.transport}
                  </p>
                  <p>
                    <strong>{t.packagesLabel}:</strong> {draftOrder.items}
                  </p>
                  <p>
                    <strong>{t.totalLabel}:</strong>{' '}
                    <span className="font-mono tabular-nums">
                      {formatTZS(draftOrder.total)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer hover:bg-light-surface-variant"
                >
                  {t.editInfoBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  {t.confirmPayBtn}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && draftOrder && (
            <form
              onSubmit={handleStep3Submit}
              className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant"
            >
              <div className="p-4 rounded-lg bg-light-surface-variant border border-light-outline-variant flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary">
                    {t.paymentInstructionsTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap">
                    {paymentConfig.type}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface">
                  {t.networkCompanyLabel}:{' '}
                  <strong>{paymentConfig.company}</strong>
                </p>
                <p className="font-mono text-headline-md text-light-primary tabular-nums">
                  {paymentConfig.number}
                </p>
                <p className="font-body text-body-md text-light-on-surface">
                  {t.accountNameLabel}:{' '}
                  <strong>{paymentConfig.accountName}</strong>
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  {t.uploadScreenshotLabel}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleScreenshotChange}
                  className="w-full text-body-md text-light-on-surface-variant file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-light-surface-variant file:text-light-primary file:font-label file:text-label-sm file:cursor-pointer"
                />
              </label>

              {isCompressingReceipt && (
                <p className="font-label text-label-sm text-light-primary">
                  {language === 'en'
                    ? 'Preparing receipt image...'
                    : 'Inaandaa picha ya risiti...'}
                </p>
              )}

              {checkoutError && (
                <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
                  {checkoutError}
                </p>
              )}

              {screenshotDataUrl && (
                <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low p-2">
                  <img
                    src={screenshotDataUrl}
                    alt="Screenshot"
                    className="w-full max-h-40 object-contain rounded"
                  />
                </div>
              )}

              {screenshotDataUrl && (
                <label className="flex items-start gap-2.5 p-3 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isConfirmedScreenshot}
                    onChange={(event) => setIsConfirmedScreenshot(event.target.checked)}
                    className="mt-0.5 accent-light-primary"
                  />
                  <span className="font-label text-label-sm text-light-on-surface">
                    {language === 'en'
                      ? 'I confirm this is a payment transaction screenshot, not a regular photo.'
                      : 'Ninathibitisha hii ni screenshot ya muamala wa malipo, siyo picha ya kawaida.'}
                  </span>
                </label>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isSubmittingOrder}
                  onClick={() => {
                    setCheckoutError('');
                    setStep(2);
                  }}
                  className="px-4 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer hover:bg-light-surface-variant disabled:opacity-50"
                >
                  {t.backBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOrder || isCompressingReceipt || (Boolean(screenshotDataUrl) && !isConfirmedScreenshot)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingOrder ? (
                    <span className="w-5 h-5 rounded-full border-2 border-light-on-primary/40 border-t-light-on-primary animate-spin" aria-label={language === 'en' ? 'Submitting' : 'Inatuma'} />
                  ) : (
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      send
                    </span>
                  )}
                  <span>
                    {isSubmittingOrder
                      ? language === 'en'
                        ? 'Submitting...'
                        : 'Inatuma...'
                      : t.submitOrderBtn}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 4 */}
          {step === 4 && submittedOrder && (
            <div className="flex flex-col gap-4 pt-2">
              <div className="p-5 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    hourglass_top
                  </span>
                  <p className="font-headline text-title-lg">
                    {t.orderPendingTitle}
                  </p>
                </div>
                <p className="font-body text-body-md">
                  {language === 'en' ? (
                    <>
                      Your ticket is{' '}
                      <strong className="font-mono tabular-nums">
                        {submittedOrder.ticket}
                      </strong>
                      . Request for{' '}
                      <strong className="font-mono tabular-nums">
                        {formatTZS(submittedOrder.total)}
                      </strong>{' '}
                      has been received and is awaiting Health Center approval.
                    </>
                  ) : (
                    <>
                      Tiketi yako ni{' '}
                      <strong className="font-mono tabular-nums">
                        {submittedOrder.ticket}
                      </strong>
                      . Maombi ya huduma ya{' '}
                      <strong className="font-mono tabular-nums">
                        {formatTZS(submittedOrder.total)}
                      </strong>{' '}
                      yamepokelewa na yanasubiri uthibitisho wa Kituo.
                    </>
                  )}
                </p>
                <p className="font-label text-label-sm">
                  {t.orderPendingNotice}
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chat
                  </span>
                  <span>{t.sendWhatsappAdminBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const ticketCode = submittedOrder.ticket;
                    handleCloseDrawer();
                    onOpenTrackerWithTicket(ticketCode);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    confirmation_number
                  </span>
                  <span>{t.trackTicketStatusBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
