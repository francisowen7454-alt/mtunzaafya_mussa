import { formatTZS } from '../data/defaults';
import {
  CenterContent,
  HealthReading,
  Language,
  Order,
  Product,
} from '../types/mtunzaafya';

export interface HealthTrendsInput {
  orders: Order[];
  products: Product[];
  healthReadings: HealthReading[];
  centerContent: CenterContent;
  language: Language;
}

export interface ComputedHealthTrends {
  totalRequests: number;
  approvedRequests: number;
  pendingRequests: number;
  approvedRevenue: number;
  pendingRevenue: number;
  kisukariCount: number;
  kisukariApproved: number;
  kisukariRevenue: number;
  pressureCount: number;
  pressureApproved: number;
  pressureRevenue: number;
  paidClientsCount: number;
  avgSystolic: number | null;
  avgDiastolic: number | null;
  avgGlucose: number | null;
}

export function computeHealthTrends({
  orders,
  products,
  healthReadings,
}: Pick<
  HealthTrendsInput,
  'orders' | 'products' | 'healthReadings'
>): ComputedHealthTrends {
  const kisukariNames = products
    .filter((p) => p.category === 'Kisukari')
    .map((p) => p.name.toLowerCase());
  const pressureNames = products
    .filter((p) => p.category === 'Pressure')
    .map((p) => p.name.toLowerCase());

  let kisukariCount = 0;
  let kisukariApproved = 0;
  let kisukariRevenue = 0;
  let pressureCount = 0;
  let pressureApproved = 0;
  let pressureRevenue = 0;
  let approvedRequests = 0;
  let pendingRequests = 0;
  let approvedRevenue = 0;
  let pendingRevenue = 0;
  const paidClientKeys = new Set<string>();

  for (const o of orders) {
    const isApproved = o.status === 'Imeidhinishwa';
    if (isApproved) {
      approvedRequests += 1;
      approvedRevenue += o.total;
      const clientKey =
        o.phone.replace(/\s+/g, '') || o.name.trim().toLowerCase();
      if (clientKey) paidClientKeys.add(clientKey);
    } else {
      pendingRequests += 1;
      pendingRevenue += o.total;
    }

    const itemsLower = o.items.toLowerCase();
    const hasKisukari =
      itemsLower.includes('kisukari') ||
      itemsLower.includes('diabetes') ||
      kisukariNames.some((n) => itemsLower.includes(n));
    const hasPressure =
      itemsLower.includes('pressure') ||
      itemsLower.includes('presha') ||
      pressureNames.some((n) => itemsLower.includes(n));

    if (hasKisukari) {
      kisukariCount += 1;
      if (isApproved) {
        kisukariApproved += 1;
        kisukariRevenue += o.total;
      }
    }
    if (hasPressure) {
      pressureCount += 1;
      if (isApproved) {
        pressureApproved += 1;
        pressureRevenue += o.total;
      }
    }
  }

  let avgSystolic: number | null = null;
  let avgDiastolic: number | null = null;
  let avgGlucose: number | null = null;

  if (healthReadings.length > 0) {
    avgSystolic = Math.round(
      healthReadings.reduce((s, r) => s + r.systolic, 0) / healthReadings.length
    );
    avgDiastolic = Math.round(
      healthReadings.reduce((s, r) => s + r.diastolic, 0) /
        healthReadings.length
    );
    avgGlucose =
      Math.round(
        (healthReadings.reduce((s, r) => s + r.glucose, 0) /
          healthReadings.length) *
          10
      ) / 10;
  }

  return {
    totalRequests: orders.length,
    approvedRequests,
    pendingRequests,
    approvedRevenue,
    pendingRevenue,
    kisukariCount,
    kisukariApproved,
    kisukariRevenue,
    pressureCount,
    pressureApproved,
    pressureRevenue,
    paidClientsCount: paidClientKeys.size,
    avgSystolic,
    avgDiastolic,
    avgGlucose,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatReportDate(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function downloadHealthTrendsCsv(input: HealthTrendsInput): void {
  const { orders, centerContent, language } = input;
  const isEn = language === 'en';
  const trends = computeHealthTrends(input);
  const dateStr = formatReportDate();

  const rows: (string | number)[][] = [
    [
      isEn
        ? `${centerContent.centerName} — Patient Health Trends Report (Pressure & Diabetes)`
        : `${centerContent.centerName} — Ripoti ya Takwimu za Afya (Presha & Kisukari)`,
    ],
    [isEn ? 'Generated Date' : 'Tarehe ya Ripoti', dateStr],
    [],
    [
      isEn ? 'Metric Summary' : 'Muhtasari wa Takwimu',
      isEn ? 'Value' : 'Kiasi / Idadi',
    ],
    [
      isEn ? 'Diabetes (Kisukari) Requests' : 'Maombi ya Kisukari',
      trends.kisukariCount,
    ],
    [
      isEn
        ? 'Diabetes Confirmed Paid Requests'
        : 'Maombi ya Kisukari Yaliyolipiwa',
      trends.kisukariApproved,
    ],
    [
      isEn ? 'Diabetes Confirmed Revenue' : 'Mapato ya Kisukari (Approved)',
      formatTZS(trends.kisukariRevenue),
    ],
    [
      isEn ? 'Blood Pressure (Presha) Requests' : 'Maombi ya Presha (Pressure)',
      trends.pressureCount,
    ],
    [
      isEn
        ? 'Blood Pressure Confirmed Paid Requests'
        : 'Maombi ya Presha Yaliyolipiwa',
      trends.pressureApproved,
    ],
    [
      isEn ? 'Blood Pressure Confirmed Revenue' : 'Mapato ya Presha (Approved)',
      formatTZS(trends.pressureRevenue),
    ],
    [
      isEn ? 'Total Verified Paying Clients' : 'Jumla ya Wateja Waliolipa',
      trends.paidClientsCount,
    ],
    [
      isEn ? 'Total Approved Revenue' : 'Jumla ya Mapato Yaliyoidhinishwa',
      formatTZS(trends.approvedRevenue),
    ],
    [
      isEn ? 'Total Pending Revenue' : 'Mapato Yanayosubiri Uthibitisho',
      formatTZS(trends.pendingRevenue),
    ],
    [],
    [
      isEn ? 'Ticket' : 'Tiketi',
      isEn ? 'Patient Name' : 'Jina la Mteja',
      isEn ? 'Phone' : 'Simu',
      isEn ? 'Location' : 'Eneo',
      isEn ? 'Care Program / Condition' : 'Huduma / Changamoto',
      isEn ? 'Delivery' : 'Usafiri',
      isEn ? 'Amount (TZS)' : 'Kiasi (TZS)',
      isEn ? 'Payment Status' : 'Hali ya Malipo',
    ],
  ];

  if (orders.length === 0) {
    rows.push([
      isEn
        ? 'No patient requests recorded yet.'
        : 'Bado hakuna maombi ya wateja yaliyorekodiwa.',
    ]);
  } else {
    for (const o of orders) {
      rows.push([
        o.ticket,
        o.name,
        o.phone,
        o.location,
        o.items,
        o.transport,
        formatTZS(o.total),
        o.status,
      ]);
    }
  }

  const csvContent =
    '\uFEFF' +
    rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${centerContent.centerName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-health-trends-${dateStr}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadHealthTrendsPdf(
  input: HealthTrendsInput
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const { orders, centerContent, language } = input;
  const isEn = language === 'en';
  const trends = computeHealthTrends(input);
  const dateStr = formatReportDate();

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  let y = 18;

  // Header Banner
  doc.setFillColor(0, 81, 22);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(
    `${centerContent.centerName} — ${
      isEn
        ? 'Patient Health & Care Trends Report'
        : 'Ripoti ya Takwimu za Afya (Presha & Kisukari)'
    }`,
    margin,
    14
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${isEn ? 'Generated' : 'Tarehe'}: ${dateStr}   |   ${
      isEn ? 'Online Health Center' : 'Kituo cha Afya Mtandaoni'
    }`,
    margin,
    22
  );

  y = 40;
  doc.setTextColor(24, 28, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    isEn
      ? '1. Pressure & Diabetes Care Statistics Summary'
      : '1. Muhtasari wa Takwimu za Kisukari & Presha',
    margin,
    y
  );
  y += 7;

  const summaryRows: [string, string][] = [
    [
      isEn ? 'Diabetes (Kisukari) Requests' : 'Maombi ya Kisukari',
      `${trends.kisukariCount} (${
        isEn ? 'Approved' : 'Yaliyolipiwa'
      }: ${trends.kisukariApproved} | ${formatTZS(trends.kisukariRevenue)})`,
    ],
    [
      isEn ? 'Blood Pressure (Presha) Requests' : 'Maombi ya Presha (Pressure)',
      `${trends.pressureCount} (${
        isEn ? 'Approved' : 'Yaliyolipiwa'
      }: ${trends.pressureApproved} | ${formatTZS(trends.pressureRevenue)})`,
    ],
    [
      isEn ? 'Verified Paying Clients' : 'Idadi ya Wateja Waliolipa',
      `${trends.paidClientsCount}`,
    ],
    [
      isEn ? 'Total Approved Revenue' : 'Jumla ya Mapato Yaliyoidhinishwa',
      formatTZS(trends.approvedRevenue),
    ],
    [
      isEn ? 'Pending Payments' : 'Malipo Yanayosubiri Uthibitisho',
      `${trends.pendingRequests} (${formatTZS(trends.pendingRevenue)})`,
    ],
  ];

  doc.setFontSize(10);
  for (const [label, value] of summaryRows) {
    doc.setFillColor(241, 244, 241);
    doc.rect(margin, y - 4.5, pageWidth - margin * 2, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 28, 27);
    doc.text(label, margin + 3, y + 0.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 81, 22);
    doc.text(value, margin + 76, y + 0.5);
    y += 9;
  }

  y += 6;
  doc.setTextColor(24, 28, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    isEn
      ? `2. Patient Care Requests Breakdown (${orders.length})`
      : `2. Orodha ya Wateja & Huduma Walizochagua (${orders.length})`,
    margin,
    y
  );
  y += 8;

  if (orders.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(64, 73, 61);
    doc.text(
      isEn
        ? 'No patient requests or care records have been logged yet.'
        : 'Bado hakuna taarifa au maombi ya wateja yaliyorekodiwa kituoni.',
      margin,
      y
    );
  } else {
    for (const o of orders) {
      if (y > pageHeight - 28) {
        doc.addPage();
        y = 20;
      }
      doc.setDrawColor(191, 202, 186);
      doc.line(margin, y - 4, pageWidth - margin, y - 4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(0, 81, 22);
      doc.text(`${o.ticket}  —  ${o.name} (${o.phone})`, margin, y + 1);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(24, 28, 27);
      const line2 = doc.splitTextToSize(
        `${o.items}   |   ${formatTZS(o.total)}   |   ${o.status}`,
        pageWidth - margin * 2
      );
      doc.text(line2, margin, y + 6);
      y += 6 + line2.length * 4.5;

      doc.setTextColor(64, 73, 61);
      doc.text(`${o.location} (${o.transport})`, margin, y + 1);
      y += 8;
    }
  }

  doc.save(
    `${centerContent.centerName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-health-trends-${dateStr}.pdf`
  );
}
