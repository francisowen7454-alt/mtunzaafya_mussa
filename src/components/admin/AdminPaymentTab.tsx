import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PaymentConfig } from '../../types/mtunzaafya';

export function AdminPaymentTab() {
  const { language, paymentConfig, updatePaymentConfig } = useStore();
  const isEn = language === 'en';

  const [payType, setPayType] = useState<PaymentConfig['type']>(
    paymentConfig.type
  );
  const [payCompany, setPayCompany] = useState(paymentConfig.company);
  const [payNumber, setPayNumber] = useState(paymentConfig.number);
  const [payAccountName, setPayAccountName] = useState(
    paymentConfig.accountName
  );
  const [payWhatsapp, setPayWhatsapp] = useState(paymentConfig.whatsapp);
  const [isSavingPay, setIsSavingPay] = useState(false);
  const [paySavedMsg, setPaySavedMsg] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    setPayType(paymentConfig.type);
    setPayCompany(paymentConfig.company);
    setPayNumber(paymentConfig.number);
    setPayAccountName(paymentConfig.accountName);
    setPayWhatsapp(paymentConfig.whatsapp);
  }, [paymentConfig]);

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingPay) return;
    setPayError('');
    setIsSavingPay(true);
    try {
      await updatePaymentConfig({
        type: payType,
        company: payCompany,
        number: payNumber.trim(),
        accountName: payAccountName.trim(),
        whatsapp: payWhatsapp.trim(),
      });
      setPaySavedMsg(true);
      window.setTimeout(() => setPaySavedMsg(false), 2500);
    } catch (err) {
      setPayError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save payment settings.'
            : 'Imeshindwa kuhifadhi mipangilio ya malipo.'
      );
    } finally {
      setIsSavingPay(false);
    }
  };

  return (
    <section className="max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          {isEn
            ? 'Health Center Payment Settings'
            : 'Mipangilio ya Malipo ya Kituo (Tanzania & WhatsApp)'}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {isEn
            ? 'These details appear directly to patients during payment after verifying their ticket.'
            : 'Taarifa hizi zitaonekana moja kwa moja kwa mteja katika hatua ya malipo baada ya kuhakiki tiketi yake.'}
        </p>
      </div>

      <form onSubmit={handleSavePayment} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Number Type' : 'Aina ya Namba'}
            </span>
            <select
              value={payType}
              onChange={(e) =>
                setPayType(e.target.value as PaymentConfig['type'])
              }
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            >
              <option value="Lipa Namba">Lipa Namba (Merchant)</option>
              <option value="Namba ya Kawaida">
                {isEn ? 'Standard Phone Number' : 'Namba ya Kawaida (Simu)'}
              </option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Network / Provider' : 'Kampuni / Mtandao'}
            </span>
            <select
              value={payCompany}
              onChange={(e) => setPayCompany(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            >
              <option value="M-Pesa (Vodacom)">M-Pesa (Vodacom)</option>
              <option value="Mixx by Yas (Tigo Pesa)">
                Mixx by Yas (Tigo Pesa)
              </option>
              <option value="Airtel Money">Airtel Money</option>
              <option value="Halopesa">Halopesa</option>
              <option value="CRDB / NMB Bank">CRDB / NMB Bank</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Payment Number' : 'Namba ya Malipo'}
            </span>
            <input
              type="text"
              required
              value={payNumber}
              onChange={(e) => setPayNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-mono text-mono-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn
                ? 'Account Holder Name'
                : 'Jina Litakalotokea Kwa Mteja'}
            </span>
            <input
              type="text"
              required
              value={payAccountName}
              onChange={(e) => setPayAccountName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg text-light-on-surface">
            {isEn
              ? 'Health Center WhatsApp Number'
              : 'Namba ya WhatsApp ya Kituo (Pokea Maombi)'}
          </span>
          <input
            type="text"
            required
            value={payWhatsapp}
            onChange={(e) => setPayWhatsapp(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-mono text-mono-md"
          />
        </label>

        {payError && (
          <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
            {payError}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSavingPay}
            className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {isSavingPay
              ? isEn
                ? 'Saving...'
                : 'Inahifadhi...'
              : isEn
                ? 'Save Payment Settings'
                : 'Hifadhi Mipangilio ya Malipo'}
          </button>
          {paySavedMsg && (
            <span className="font-label text-label-sm text-light-secondary">
              {isEn ? 'Saved!' : 'Imehifadhiwa!'}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
