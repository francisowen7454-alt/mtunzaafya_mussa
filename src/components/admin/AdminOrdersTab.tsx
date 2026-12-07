import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types/mtunzaafya';
import { AdminOrdersTable } from './AdminOrdersTable';

type OrderFilter = 'all' | 'approved' | 'pending';

interface AdminOrdersTabProps {
  approvedOrdersCount: number;
  pendingOrdersCount: number;
  onPreviewReceipt: (order: Order) => void;
  getWhatsAppHref: (order: Order) => string;
}

export function AdminOrdersTab({
  approvedOrdersCount,
  pendingOrdersCount,
  onPreviewReceipt,
  getWhatsAppHref,
}: AdminOrdersTabProps) {
  const { language, orders, approveOrder } = useStore();
  const isEn = language === 'en';
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');

  const visibleOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (orderFilter === 'approved') return o.status === 'Imeidhinishwa';
        if (orderFilter === 'pending') return o.status !== 'Imeidhinishwa';
        return true;
      }),
    [orders, orderFilter]
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-title-lg text-light-on-surface">
          {isEn
            ? 'All Requests & Payment Approval'
            : 'Maombi Yote & Uthibitisho wa Malipo'}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                id: 'all',
                label: isEn
                  ? `All Requests (${orders.length})`
                  : `Maombi Yote (${orders.length})`,
              },
              {
                id: 'pending',
                label: isEn
                  ? `Pending (${pendingOrdersCount})`
                  : `Yanasubiri Approve (${pendingOrdersCount})`,
              },
              {
                id: 'approved',
                label: isEn
                  ? `Approved (${approvedOrdersCount})`
                  : `Yaliyoidhinishwa (${approvedOrdersCount})`,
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
        orders={visibleOrders}
        onApprove={approveOrder}
        onPreviewReceipt={onPreviewReceipt}
        getWhatsAppHref={getWhatsAppHref}
      />
    </section>
  );
}
