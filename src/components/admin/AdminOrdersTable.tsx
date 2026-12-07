import { useState } from 'react';
import { formatTZS } from '../../data/defaults';
import { Order } from '../../types/mtunzaafya';

interface AdminOrdersTableProps {
  isEn: boolean;
  orders: Order[];
  onApprove: (ticket: string) => Promise<Order | undefined>;
  onPreviewReceipt: (order: Order) => void;
  getWhatsAppHref: (order: Order) => string;
}

export function AdminOrdersTable({
  isEn,
  orders,
  onApprove,
  onPreviewReceipt,
  getWhatsAppHref,
}: AdminOrdersTableProps) {
  const [approvingTicket, setApprovingTicket] = useState<string | null>(null);
  const [approveError, setApproveError] = useState('');

  const handleApprove = async (ticket: string) => {
    if (approvingTicket) return;
    setApproveError('');
    setApprovingTicket(ticket);
    try {
      await onApprove(ticket);
    } catch (err) {
      setApproveError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to approve payment.'
            : 'Imeshindwa kuthibitisha malipo.'
      );
    } finally {
      setApprovingTicket(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {approveError && (
        <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container flex items-center justify-between gap-3">
          <span className="font-label text-label-sm">{approveError}</span>
          <button
            type="button"
            onClick={() => setApproveError('')}
            className="font-label text-label-sm underline cursor-pointer shrink-0"
          >
            {isEn ? 'Close' : 'Funga'}
          </button>
        </div>
      )}

      <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Ticket & Patient' : 'Tiketi & Mteja'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Location & Delivery' : 'Eneo & Usafiri'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Money Amount' : 'Kiasi cha Fedha'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Status' : 'Hali'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isEn ? 'Approval' : 'Uthibitisho'}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                >
                  {isEn
                    ? 'No care requests in this filter yet.'
                    : 'Hakuna maombi katika kundi hili bado.'}
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const isApproved = o.status === 'Imeidhinishwa';
                const isApproving = approvingTicket === o.ticket;
                return (
                  <tr
                    key={o.ticket}
                    className="hover:bg-light-surface-container-low"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          {o.ticket}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface">
                          {o.name} • {o.phone}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          {o.items}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-light-on-surface">
                          {o.transport}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          {o.location}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatTZS(o.total)}
                        </span>
                        {o.screenshot && (
                          <button
                            type="button"
                            onClick={() => onPreviewReceipt(o)}
                            className="font-label text-label-sm text-light-primary underline cursor-pointer"
                          >
                            {isEn ? 'View Screenshot' : 'Angalia Screenshot'}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-label text-label-sm whitespace-nowrap ${
                          isApproved ? 'text-light-secondary' : 'text-warning'
                        }`}
                      >
                        {isApproved
                          ? isEn
                            ? 'Paid · Approved'
                            : 'Amelipa · Imeidhinishwa'
                          : isEn
                            ? 'Pending Approval'
                            : 'Inasubiri Uthibitisho'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {isApproved ? (
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className="font-label text-label-sm text-light-secondary whitespace-nowrap">
                            {isEn
                              ? 'Already Approved'
                              : 'Tayari imethibitishwa'}
                          </span>
                          <a
                            href={getWhatsAppHref(o)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-label-sm text-light-primary underline whitespace-nowrap"
                          >
                            {isEn
                              ? 'Send Confirmation on WhatsApp'
                              : 'Tuma Uthibitisho WhatsApp'}
                          </a>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={Boolean(approvingTicket)}
                          onClick={() => void handleApprove(o.ticket)}
                          className="px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap cursor-pointer disabled:opacity-60"
                        >
                          {isApproving
                            ? isEn
                              ? 'Approving...'
                              : 'Inathibitisha...'
                            : isEn
                              ? 'Approve Payment'
                              : 'Thibitisha Malipo (Approve)'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
