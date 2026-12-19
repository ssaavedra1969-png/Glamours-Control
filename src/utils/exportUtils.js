import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { formatCurrency } from './formatCurrency';
import { formatDate } from './dateUtils';

export function exportToCSV(data, filename) {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((h) => {
        const val = row[h];
        if (typeof val === 'string' && val.includes(',')) return `"${val}"`;
        return val;
      }).join(',')
    ),
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${filename}.csv`);
}

export function exportToExcel(data, filename) {
  if (!data || data.length === 0) return;
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Datos');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, `${filename}.xlsx`);
}

export function exportToPDF(data, columns, title, filename) {
  const doc = new jsPDF('l', 'mm', 'a4');

  doc.setFontSize(18);
  doc.setTextColor(109, 40, 217);
  doc.text("GLAMOUR'S", 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(title, 14, 22);
  doc.text(`Fecha: ${formatDate(new Date())}`, 14, 28);

  const headers = columns.map((c) => c.header);
  const bodyData = data.map((row) =>
    columns.map((c) => {
      const val = row[c.key];
      if (c.format === 'currency') return formatCurrency(val);
      if (c.format === 'date') return formatDate(val);
      return String(val ?? '');
    })
  );

  doc.autoTable({
    head: [headers],
    body: bodyData,
    startY: 32,
    theme: 'grid',
    headStyles: { fillColor: [109, 40, 217], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7 },
    alternateRowStyles: { fillColor: [245, 243, 255] },
    margin: { top: 32 },
  });

  doc.save(`${filename}.pdf`);
}

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

export function exportLuxcarPDF(data) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const margin = 14;
  const GOLD = [212, 175, 55];
  const DARK = [20, 24, 36];
  const SOFT = [245, 245, 247];
  const ahora = new Date();
  const fechaLarga = ahora.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' });

  const drawHeader = (subtitulo) => {
    // top band
    doc.setFillColor(...DARK);
    doc.rect(0, 0, W, 34, 'F');
    // gold accent line
    doc.setFillColor(...GOLD);
    doc.rect(0, 34, W, 1.8, 'F');
    // subtle right accent
    doc.setFillColor(35, 40, 55);
    doc.rect(W - 70, 0, 70, 34, 'F');
    doc.setFillColor(...GOLD);
    doc.rect(W - 70, 0, 1.5, 34, 'F');

    // brand
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text("GLAMOUR'S", margin, 15);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(200, 200, 200);
    doc.text('SISTEMA DE GESTION COMERCIAL', margin, 21);

    // right side meta
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...GOLD);
    doc.text('REGALOS EMPRESARIALES', W - margin, 13, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(210, 210, 210);
    doc.text(subtitulo, W - margin, 19, { align: 'right' });
    doc.text(`Emitido: ${fechaLarga}`, W - margin, 25, { align: 'right' });
  };

  const drawFooter = (page, total) => {
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(margin, H - 12, W - margin, H - 12);
    doc.setFontSize(7.5);
    doc.setTextColor(130, 130, 130);
    doc.setFont('helvetica', 'normal');
    doc.text("GLAMOUR'S · Regalos Empresariales · Documento confidencial", margin, H - 7.5);
    doc.text(`Página ${page} de ${total}`, W - margin, H - 7.5, { align: 'right' });
  };

  const sectionTitle = (y, title, count, rgb) => {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    doc.roundedRect(margin, y - 5, 3, 8, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...DARK);
    doc.text(title, margin + 6, y + 1);
    // count pill
    const label = `${count} registros`;
    doc.setFontSize(7.5);
    const tw = doc.getTextWidth(label) + 6;
    doc.setFillColor(...SOFT);
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(margin + 6 + doc.getTextWidth(title) + 3, y - 4, tw, 6, 2, 2, 'FD');
    doc.setTextColor(90, 90, 90);
    doc.text(label, margin + 6 + doc.getTextWidth(title) + 6, y + 0.2);
    return y + 6;
  };

  const cumple = (data.cumple || []).map((p, i) => ({ ...p, _i: i + 1 }))
    .sort((a, b) => (a.mes - b.mes) || (a.dia - b.dia) || String(a.nombre).localeCompare(String(b.nombre)));
  const nino = (data.nino || []).map((p, i) => ({ ...p, _i: i + 1 }))
    .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
  const navidad = (data.navidad || []).map((p, i) => ({ ...p, _i: i + 1 }))
    .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));

  // Summary page header
  drawHeader('Listado general de clientes');

  // summary cards
  const cards = [
    { label: 'Cumpleaños', value: cumple.length, sub: `${cumple.filter(p=>p.estado===1).length} activos`, rgb: [184, 134, 11] },
    { label: 'Día del Niño', value: nino.length, sub: 'registros', rgb: [79, 70, 229] },
    { label: 'Navidad', value: navidad.length, sub: 'registros', rgb: [185, 28, 28] },
  ];
  const cardW = (W - margin * 2 - 10) / 3;
  let cy = 44;
  cards.forEach((c, i) => {
    const x = margin + i * (cardW + 5);
    doc.setFillColor(252, 252, 253);
    doc.setDrawColor(230, 230, 232);
    doc.roundedRect(x, cy, cardW, 22, 2.5, 2.5, 'FD');
    doc.setFillColor(c.rgb[0], c.rgb[1], c.rgb[2]);
    doc.roundedRect(x, cy, 2.5, 22, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(c.rgb[0], c.rgb[1], c.rgb[2]);
    doc.text(String(c.value), x + 8, cy + 10);
    doc.setFontSize(8.5);
    doc.setTextColor(40, 40, 40);
    doc.text(c.label, x + 8, cy + 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    doc.text(c.sub, x + cardW - 4, cy + 16, { align: 'right' });
  });

  let y = 74;

  const tableBase = {
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2.5, lineColor: [230, 230, 232], lineWidth: 0.2, textColor: [40, 40, 40], valign: 'middle' },
    alternateRowStyles: { fillColor: [250, 250, 252] },
    margin: { left: margin, right: margin, top: 42, bottom: 18 },
    didDrawPage: (d) => {
      // redraw header on new pages
      if (d.pageNumber > 1) { /* header drawn below in loop */ }
    },
  };

  const drawSection = (title, rgb, head, body, after) => {
    if (y > H - 60) { doc.addPage(); drawHeader('Listado general de clientes'); y = 44; }
    y = sectionTitle(y, title, body.length, rgb);
    doc.autoTable({
      ...tableBase,
      startY: y,
      head: [head],
      body: body.length ? body : [['—', 'Sin registros', '', '']],
      headStyles: { fillColor: rgb, textColor: [255,255,255], fontStyle: 'bold', fontSize: 8.2, halign: 'left' },
      columnStyles: after.columnStyles,
    });
    y = doc.lastAutoTable.finalY + 10;
  };

  drawSection('Cumpleaños', [184, 134, 11],
    ['#', 'Nombre y Apellido', 'Fecha de cumpleaños', 'Estado'],
    cumple.map((p) => [p._i, p.nombre || '', `${p.dia} de ${MESES[p.mes] || ''}`, p.estado === 1 ? 'Activo' : 'A confirmar']),
    { columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 85 }, 2: { cellWidth: 45 }, 3: { cellWidth: 30, halign: 'center' } } }
  );

  drawSection('Día del Niño', [79, 70, 229],
    ['#', 'Nombre y Apellido', 'Fecha', ''],
    nino.map((p) => [p._i, p.nombre || '', p.fecha || '-', '']),
    { columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 100 }, 2: { cellWidth: 35, halign: 'center' }, 3: { cellWidth: 25 } } }
  );

  drawSection('Navidad', [185, 28, 28],
    ['#', 'Nombre y Apellido', 'Fecha', ''],
    navidad.map((p) => [p._i, p.nombre || '', p.fecha || '-', '']),
    { columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 100 }, 2: { cellWidth: 35, halign: 'center' }, 3: { cellWidth: 25 } } }
  );

  // headers/footers on all pages
  const total = doc.internal.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    // redraw header for pages after first (autoTable may have added them)
    if (i > 1) drawHeader('Listado general de clientes');
    drawFooter(i, total);
  }

  const nombre = `GLAMOURS_Regalos_Empresariales_${ahora.toISOString().slice(0, 10)}`;
  doc.save(`${nombre}.pdf`);
}
