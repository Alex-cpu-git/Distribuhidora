import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Customer, PastOrder } from './types';
import { CargarDatosEmpresa } from './configEmpresa';
import { FormatearCantidad } from './inventarioDominio';

const ColorRojoOscuro = { r: 122, g: 30, b: 30 };
const ColorGrisOscuro = { r: 55, g: 55, b: 55 };
const ColorGrisClaro = { r: 248, g: 248, b: 248 };
const ColorGrisBorde = { r: 210, g: 210, b: 210 };
const ColorGrisTexto = { r: 100, g: 100, b: 100 };
const ColorNegro = { r: 33, g: 33, b: 33 };

function DibujarBloqueDatos(
  doc: jsPDF,
  titulo: string,
  lineas: string[],
  x: number,
  y: number,
  ancho: number,
): number {
  const alto = 8 + lineas.length * 5 + 6;
  doc.setFillColor(ColorGrisClaro.r, ColorGrisClaro.g, ColorGrisClaro.b);
  doc.rect(x, y, ancho, alto, 'F');
  doc.setDrawColor(ColorGrisBorde.r, ColorGrisBorde.g, ColorGrisBorde.b);
  doc.rect(x, y, ancho, alto, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(ColorGrisOscuro.r, ColorGrisOscuro.g, ColorGrisOscuro.b);
  doc.text(titulo, x + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(ColorNegro.r, ColorNegro.g, ColorNegro.b);
  lineas.forEach((linea, i) => {
    doc.text(linea, x + 4, y + 14 + i * 5);
  });

  return y + alto;
}

export function GenerarPdfPedidoProveedor(pedido: PastOrder, proveedor?: Customer): void {
  const empresa = CargarDatosEmpresa();
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margen = 15;

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 36, 'F');

  doc.setDrawColor(ColorRojoOscuro.r, ColorRojoOscuro.g, ColorRojoOscuro.b);
  doc.setLineWidth(0.8);
  doc.line(margen, 34, pageWidth - margen, 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(ColorRojoOscuro.r, ColorRojoOscuro.g, ColorRojoOscuro.b);
  doc.text(empresa.nombre, margen, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(ColorGrisOscuro.r, ColorGrisOscuro.g, ColorGrisOscuro.b);
  doc.text('SOLICITUD DE PEDIDO', pageWidth - margen, 14, { align: 'right' });
  doc.setFontSize(8);
  doc.setTextColor(ColorGrisTexto.r, ColorGrisTexto.g, ColorGrisTexto.b);
  doc.text('Requerimiento de mercadería', pageWidth - margen, 21, { align: 'right' });

  let y = 44;

  const lineasSolicitante = [
    empresa.nombreLegal,
    `RUC: ${empresa.ruc}`,
    empresa.direccion,
    `Tel: ${empresa.telefono}`,
    `Email: ${empresa.email}`,
  ];

  const lineasProveedor: string[] = [proveedor?.nombre ?? pedido.clienteNombre];
  if (proveedor?.documento && proveedor.documento !== '00000000') {
    lineasProveedor.push(`RUC/DNI: ${proveedor.documento}`);
  }
  if (proveedor?.telefono && proveedor.telefono !== '-') {
    lineasProveedor.push(`Tel: ${proveedor.telefono}`);
  }
  if (proveedor?.email && proveedor.email !== '-') {
    lineasProveedor.push(`Email: ${proveedor.email}`);
  }

  const anchoBloque = (pageWidth - margen * 2 - 6) / 2;
  const yBloqueIzq = DibujarBloqueDatos(doc, 'DE (SOLICITANTE)', lineasSolicitante, margen, y, anchoBloque);
  const yBloqueDer = DibujarBloqueDatos(
    doc,
    'PARA (PROVEEDOR)',
    lineasProveedor,
    margen + anchoBloque + 6,
    y,
    anchoBloque,
  );
  y = Math.max(yBloqueIzq, yBloqueDer) + 8;

  doc.setFillColor(ColorGrisClaro.r, ColorGrisClaro.g, ColorGrisClaro.b);
  doc.rect(margen, y, pageWidth - margen * 2, 10, 'F');
  doc.setDrawColor(ColorGrisBorde.r, ColorGrisBorde.g, ColorGrisBorde.b);
  doc.rect(margen, y, pageWidth - margen * 2, 10, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(ColorNegro.r, ColorNegro.g, ColorNegro.b);
  doc.text(`N° de pedido: ${pedido.id}`, margen + 4, y + 7);
  doc.text(`Fecha: ${pedido.date}`, pageWidth / 2, y + 7, { align: 'center' });
  doc.text(`Hora: ${pedido.time}`, pageWidth - margen - 4, y + 7, { align: 'right' });
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(ColorGrisTexto.r, ColorGrisTexto.g, ColorGrisTexto.b);
  doc.text('Se solicita la provisión de los siguientes productos:', margen, y);
  y += 8;

  const tableData = pedido.items.map((item, index) => [
    (index + 1).toString(),
    item.product.codigo,
    item.product.nombre,
    item.product.presentacion,
    FormatearCantidad(item.quantity, item.product.presentacion),
  ]);

  autoTable(doc, {
    startY: y,
    head: [['#', 'Código', 'Descripción del producto', 'Presentación', 'Cantidad solicitada']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: [ColorGrisOscuro.r, ColorGrisOscuro.g, ColorGrisOscuro.b],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 4,
      textColor: [ColorNegro.r, ColorNegro.g, ColorNegro.b],
    },
    alternateRowStyles: {
      fillColor: [252, 252, 252],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { cellWidth: 24 },
      3: { halign: 'center', cellWidth: 28 },
      4: { halign: 'center', cellWidth: 38 },
    },
    margin: { left: margen, right: margen },
  });

  doc.setFillColor(ColorGrisClaro.r, ColorGrisClaro.g, ColorGrisClaro.b);
  doc.rect(0, pageHeight - 12, pageWidth, 12, 'F');
  doc.setDrawColor(ColorGrisBorde.r, ColorGrisBorde.g, ColorGrisBorde.b);
  doc.line(0, pageHeight - 12, pageWidth, pageHeight - 12);

  doc.setFontSize(7);
  doc.setTextColor(ColorGrisTexto.r, ColorGrisTexto.g, ColorGrisTexto.b);
  doc.text(
    `${empresa.nombreLegal} · RUC ${empresa.ruc} · Generado el ${new Date().toLocaleString()}`,
    pageWidth / 2,
    pageHeight - 5,
    { align: 'center' },
  );

  const proveedorSlug = (proveedor?.nombre ?? pedido.clienteNombre)
    .replace(/[^a-zA-Z0-9]/g, '_')
    .slice(0, 30);
  doc.save(`Solicitud_${pedido.id}_${proveedorSlug}.pdf`);
}
