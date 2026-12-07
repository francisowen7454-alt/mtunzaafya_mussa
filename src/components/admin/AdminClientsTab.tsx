import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatTZS } from '../../data/defaults';
import { Order } from '../../types/mtunzaafya';
import { computeHealthTrends } from '../../utils/exportHealthReport';
import { AdminOrdersTable } from './AdminOrdersTable';

export interface ClientSummary {
  key: string;
  name: string;
  phone: string;
  location: string;
  totalOrders: number;
  approvedOrders: number;
  pendingOrders: number;
  totalSpent: number;
  approvedSpent: number;
  pendingSpent: number;
}

type OrderFilter = 'all' | 'approved' | 'pending';
type ClientPaymentFilter = 'all' | 'paid' | 'pending';

interface AdminClientsTabProps {
  clientsList: ClientSummary[];
  paidClientsCount: number;
  pendingClientsCount: number;
  approvedOrdersCount: number;
  pendingOrdersCount: number;
  approvedRevenue: number;
  pendingRevenue: number;
  totalSalesAll: number;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onPreviewReceipt: (order: Order) => void;
  getWhatsAppHref: (order: Order) => string;
}

export function AdminClientsTab({
  clientsList,
  paidClientsCount,
  pendingClientsCount,
  approvedOrdersCount,
  pendingOrdersCount,
  approvedRevenue,
  pendingRevenue,
  totalSalesAll,
  onExportCsv,
  onExportPdf,
  onPreviewReceipt,
  getWhatsAppHref,
}: AdminClientsTabProps) {
  const { language, orders, products, healthReadings, approveOrder } =
    useStore();
  const isEn = language === 'en';

  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [clientPaymentFilter, setClientPaymentFilter] =
    useState<ClientPaymentFilter>('all');
  const [selectedClientPhone, setSelectedClientPhone] = useState<string | null>(
    null
  );

  const healthTrends = useMemo(
    () => computeHealthTrends({ orders, products, healthReadings }),
    [orders, products, healthReadings]
  );

  const filteredClients = useMemo(() => {
    if (clientPaymentFilter === 'paid') {
      return clientsList.filter((c) => c.approvedOrders > 0);
    }
    if (clientPaymentFilter === 'pending') {
      return clientsList.filter((c) => c.pendingOrders > 0);
    }
    return clientsList;
  }, [clientsList, clientPaymentFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'approved' && o.status !== 'Imeidhinishwa') {
        return false;
      }
      if (orderFilter === 'pending' && o.status === 'Imeidhinishwa') {
        return false;
      }
      if (selectedClientPhone) {
        const key = o.phone.replace(/\s+/g, '') || o.name.toLowerCase();
        if (key !== selectedClientPhone) return false;
      }
      return true;
    });
  }, [orders, orderFilter, selectedClientPhone]);

  return (
    <section className="flex flex-col gap-6">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-title-md text-light-on-surface">
            {isEn
              ? 'Patient Health Trends Report (Pressure & Diabetes)'
              : 'Ripoti ya Takwimu za Wagonjwa (Presha & Kisukari)'}
          </h2>
          <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
            {isEn
              ? `Diabetes: ${healthTrends.kisukariCount} requests (${formatTZS(healthTrends.kisukariRevenue)}) · Pressure: ${healthTrends.pressureCount} requests (${formatTZS(healthTrends.pressureRevenue)})`
              : `Kisukari: maombi ${healthTrends.kisukariCount} (${formatTZS(healthTrends.kisukariRevenue)}) · Presha: maombi ${healthTrends.pressureCount} (${formatTZS(healthTrends.pressureRevenue)})`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>{isEn ? 'Export CSV Report' : 'Pakua Ripoti (CSV)'}</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              picture_as_pdf
            </span>
            <span>{isEn ? 'Export PDF Report' : 'Pakua Ripoti (PDF)'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-secondary">
            {isEn
              ? 'Clients Who Paid (Verified Payments)'
              : 'Idadi ya Wateja Waliolipa (Malipo Yaliyothibitishwa)'}
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-headline-md text-light-primary tabular-nums">
              {paidClientsCount}{' '}
              <span className="text-body-md text-light-on-surface-variant">
                {isEn ? 'clients' : 'wateja'}
              </span>
            </span>
            <span className="font-mono text-mono-md text-light-secondary tabular-nums">
              {formatTZS(approvedRevenue)}
            </span>
          </div>
          <p className="font-body text-label-sm text-light-on-surface-variant">
            {isEn
              ? `${approvedOrdersCount} approved care payments received`
              : `Oda ${approvedOrdersCount} zimethibitishwa kulipiwa`}
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-warning">
            {isEn
              ? 'Clients Awaiting Payment Approval'
              : 'Wateja Wanaosubiri Uthibitisho wa Malipo'}
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-headline-md text-warning tabular-nums">
              {pendingClientsCount}{' '}
              <span className="text-body-md text-light-on-surface-variant">
                {isEn ? 'clients' : 'wateja'}
              </span>
            </span>
            <span className="font-mono text-mono-md text-warning tabular-nums">
              {formatTZS(pendingRevenue)}
            </span>
          </div>
          <p className="font-body text-label-sm text-light-on-surface-variant">
            {isEn
              ? `${pendingOrdersCount} requests pending review`
              : `Maombi ${pendingOrdersCount} yanasubiri uhakiki`}
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {isEn
              ? 'Total Registered Clients & Value'
              : 'Jumla ya Wateja Wote & Thamani Yote'}
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {clientsList.length}{' '}
              <span className="text-body-md text-light-on-surface-variant">
                {isEn ? 'clients' : 'wateja'}
              </span>
            </span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {formatTZS(totalSalesAll)}
            </span>
          </div>
          <p className="font-body text-label-sm text-light-on-surface-variant">
            {isEn
              ? `${orders.length} total care requests`
              : `Jumla ya maombi ${orders.length}`}
          </p>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {isEn
                ? `Paying Clients Directory (${filteredClients.length})`
                : `Orodha ya Wateja & Malipo Yao (${filteredClients.length})`}
            </h2>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {isEn
                ? 'Shows the exact number of clients who bought programs based on their confirmed vs pending payments.'
                : 'Huonesha idadi ya wateja walionunua huduma kutokana na malipo waliyofanya (yaliyoidhinishwa na yanayosubiri).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: 'all',
                  label: isEn
                    ? `All (${clientsList.length})`
                    : `Wote (${clientsList.length})`,
                },
                {
                  id: 'paid',
                  label: isEn
                    ? `Paid (${paidClientsCount})`
                    : `Waliolipa (${paidClientsCount})`,
                },
                {
                  id: 'pending',
                  label: isEn
                    ? `Pending (${pendingClientsCount})`
                    : `Wanaosubiri (${pendingClientsCount})`,
                },
              ] as { id: ClientPaymentFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setClientPaymentFilter(f.id)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                  clientPaymentFilter === f.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant'
                }`}
              >
                {f.label}
              </button>
            ))}

            {selectedClientPhone && (
              <button
                type="button"
                onClick={() => setSelectedClientPhone(null)}
                className="px-3.5 py-1.5 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm cursor-pointer"
              >
                {isEn ? 'Clear Selection' : 'Ondoa Uchaguzi'}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Client & Phone' : 'Mteja & Simu'}
                </th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Location' : 'Eneo'}
                </th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Paid / Pending' : 'Malipo (Paid / Pending)'}
                </th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Verified Paid Money' : 'Pesa Aliyolipa (Approved)'}
                </th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Total Billed' : 'Jumla Yote'}
                </th>
                <th className="px-4 py-3 text-right font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Details' : 'Chuja Maombi'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredClients.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    {isEn
                      ? 'No clients match this payment filter yet.'
                      : 'Hakuna wateja katika kundi hili bado.'}
                  </td>
                </tr>
              ) : (
                filteredClients.map((c) => {
                  const isSelected = selectedClientPhone === c.key;
                  return (
                    <tr
                      key={c.key}
                      className={
                        isSelected
                          ? 'bg-light-surface-variant/40'
                          : 'hover:bg-light-surface-container-low'
                      }
                    >
                      <td className="px-4 py-3">
                        <p className="font-title text-title-md text-light-on-surface">
                          {c.name}
                        </p>
                        <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          {c.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant">
                        {c.location}
                      </td>
                      <td className="px-4 py-3 font-label text-label-sm tabular-nums">
                        <span className="text-light-secondary">
                          {c.approvedOrders} {isEn ? 'Paid' : 'Amelipa'}
                        </span>{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="text-warning">
                          {c.pendingOrders} {isEn ? 'Pending' : 'Inasubiri'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-md text-light-secondary tabular-nums whitespace-nowrap">
                        {formatTZS(c.approvedSpent)}
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                        {formatTZS(c.totalSpent)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedClientPhone(isSelected ? null : c.key)
                          }
                          className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                            isSelected
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container-low border border-light-outline-variant text-light-primary hover:bg-light-surface-variant'
                          }`}
                        >
                          {isSelected
                            ? isEn
                              ? 'Selected'
                              : 'Imechaguliwa'
                            : isEn
                              ? 'View Payments'
                              : 'Angalia Malipo'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {isEn
              ? 'Client Care Requests & Payments'
              : 'Maombi & Malipo ya Wateja'}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: 'all',
                  label: isEn
                    ? `All (${orders.length})`
                    : `Zote (${orders.length})`,
                },
                {
                  id: 'approved',
                  label: isEn
                    ? `Paid / Approved (${approvedOrdersCount})`
                    : `Yaliyolipiwa (${approvedOrdersCount})`,
                },
                {
                  id: 'pending',
                  label: isEn
                    ? `Pending (${pendingOrdersCount})`
                    : `Yanasubiri Approve (${pendingOrdersCount})`,
                },
              ] as { id: OrderFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOrderFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                  orderFilter === tab.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AdminOrdersTable
          isEn={isEn}
          orders={filteredOrders}
          onApprove={approveOrder}
          onPreviewReceipt={onPreviewReceipt}
          getWhatsAppHref={getWhatsAppHref}
        />
      </div>
    </section>
  );
}
