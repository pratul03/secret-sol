import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from '@/core/storage';

export interface InvoicePdfData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  companyName: string;
  companyAddress?: string;
  companyGstin?: string;
  customerName: string;
  customerGstin?: string;
  customerAddress?: string;
  items: {
    description: string;
    hsnCode?: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    lineTotal: number;
  }[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  irn?: string;
  ackNo?: string;
}

export interface PayslipPdfData {
  employeeCode: string;
  employeeName: string;
  designation: string;
  department: string;
  month: number;
  year: number;
  pan?: string;
  uan?: string;
  bankAccount?: string;
  earnings: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
  grossPay: number;
  totalDeductions: number;
  netPay: number;
}

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);

  constructor(private readonly storageService: StorageService) {}

  /**
   * Render GST-compliant Sales Invoice HTML
   */
  renderInvoiceHtml(data: InvoicePdfData): string {
    const itemRows = data.items
      .map(
        (it, idx) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${idx + 1}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${it.description}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${it.hsnCode ?? '-'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${it.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${it.unitPrice.toFixed(2)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${(it.taxRate * 100).toFixed(0)}%</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">₹${it.lineTotal.toFixed(2)}</td>
        </tr>`,
      )
      .join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Tax Invoice - ${data.invoiceNumber}</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #2a262c; margin: 0; padding: 24px; font-size: 13px; line-height: 1.4; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #dc471a; padding-bottom: 16px; margin-bottom: 20px; }
    .badge { background: #fff0e6; color: #bc411c; font-weight: bold; padding: 4px 10px; border-radius: 6px; display: inline-block; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th { background: #f9f7f8; padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; color: #746e76; border-bottom: 2px solid #e5e7eb; }
    .summary-box { float: right; width: 280px; margin-top: 20px; }
    .summary-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; }
    .total-row { font-size: 16px; font-weight: bold; color: #bc411c; border-top: 2px solid #e5e7eb; padding-top: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h2 style="margin: 0 0 4px 0; color: #2a262c;">${data.companyName}</h2>
      <div>${data.companyAddress ?? ''}</div>
      ${data.companyGstin ? `<div><strong>GSTIN:</strong> ${data.companyGstin}</div>` : ''}
    </div>
    <div style="text-align: right;">
      <div class="badge">TAX INVOICE</div>
      <h3 style="margin: 8px 0 2px 0;">${data.invoiceNumber}</h3>
      <div>Date: ${data.invoiceDate}</div>
      <div>Due Date: ${data.dueDate}</div>
    </div>
  </div>

  <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
    <div style="width: 48%;">
      <strong style="color: #4b5563;">Billed To:</strong>
      <div style="font-weight: 600; font-size: 14px; margin-top: 4px;">${data.customerName}</div>
      <div>${data.customerAddress ?? ''}</div>
      ${data.customerGstin ? `<div><strong>GSTIN:</strong> ${data.customerGstin}</div>` : ''}
    </div>
    ${
      data.irn
        ? `<div style="width: 48%; text-align: right; font-size: 11px; color: #6b7280;">
          <div><strong>IRN:</strong> ${data.irn}</div>
          ${data.ackNo ? `<div><strong>Ack No:</strong> ${data.ackNo}</div>` : ''}
        </div>`
        : ''
    }
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 40px; text-align: center;">#</th>
        <th>Item Description</th>
        <th style="width: 80px; text-align: center;">HSN</th>
        <th style="width: 60px; text-align: right;">Qty</th>
        <th style="width: 90px; text-align: right;">Rate</th>
        <th style="width: 60px; text-align: right;">GST</th>
        <th style="width: 100px; text-align: right;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${itemRows}
    </tbody>
  </table>

  <div class="summary-box">
    <div class="summary-row"><span>Subtotal:</span><span>₹${data.subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>GST Tax Total:</span><span>₹${data.taxTotal.toFixed(2)}</span></div>
    <div class="summary-row total-row"><span>Grand Total:</span><span>₹${data.grandTotal.toFixed(2)}</span></div>
  </div>
</body>
</html>`;
  }

  /**
   * Render Indian Statutory Employee Payslip HTML
   */
  renderPayslipHtml(data: PayslipPdfData): string {
    const earningRows = data.earnings
      .map(
        (e) => `
        <div style="display: flex; justify-content: space-between; padding: 4px 0;">
          <span>${e.name}</span>
          <span>₹${e.amount.toFixed(2)}</span>
        </div>`,
      )
      .join('');

    const deductionRows = data.deductions
      .map(
        (d) => `
        <div style="display: flex; justify-content: space-between; padding: 4px 0;">
          <span>${d.name}</span>
          <span>₹${d.amount.toFixed(2)}</span>
        </div>`,
      )
      .join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Payslip - ${data.employeeName} (${data.month}/${data.year})</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #2a262c; padding: 24px; font-size: 13px; line-height: 1.4; }
    .box { border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  </style>
</head>
<body>
  <div style="text-align: center; border-bottom: 2px solid #dc471a; padding-bottom: 12px; margin-bottom: 16px;">
    <h2 style="margin: 0; color: #bc411c;">PAYSLIP</h2>
    <div style="font-weight: 600; color: #746e76;">For the month of ${data.month}/${data.year}</div>
  </div>

  <div class="box">
    <div class="grid">
      <div>
        <div><strong>Employee Code:</strong> ${data.employeeCode}</div>
        <div><strong>Employee Name:</strong> ${data.employeeName}</div>
        <div><strong>Designation:</strong> ${data.designation}</div>
        <div><strong>Department:</strong> ${data.department}</div>
      </div>
      <div>
        <div><strong>PAN:</strong> ${data.pan ?? 'N/A'}</div>
        <div><strong>UAN:</strong> ${data.uan ?? 'N/A'}</div>
        <div><strong>Bank A/C:</strong> ${data.bankAccount ?? 'N/A'}</div>
      </div>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h4 style="margin: 0 0 10px 0; color: #065f46; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px;">EARNINGS</h4>
      ${earningRows}
      <div style="display: flex; justify-content: space-between; font-weight: bold; border-top: 1px solid #e5e7eb; margin-top: 8px; padding-top: 6px;">
        <span>Gross Earnings:</span><span>₹${data.grossPay.toFixed(2)}</span>
      </div>
    </div>

    <div class="box">
      <h4 style="margin: 0 0 10px 0; color: #b91c1c; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px;">DEDUCTIONS</h4>
      ${deductionRows}
      <div style="display: flex; justify-content: space-between; font-weight: bold; border-top: 1px solid #e5e7eb; margin-top: 8px; padding-top: 6px;">
        <span>Total Deductions:</span><span>₹${data.totalDeductions.toFixed(2)}</span>
      </div>
    </div>
  </div>

  <div class="box" style="background: #f0fdf4; border-color: #86efac; text-align: center; font-size: 18px; font-weight: bold; color: #166534;">
    NET PAY: ₹${data.netPay.toFixed(2)}
  </div>
</body>
</html>`;
  }

  /**
   * Uploads rendered document to S3 and returns the public or presigned download URL
   */
  async uploadHtmlDocument(
    companyId: string,
    folder: string,
    filename: string,
    htmlContent: string,
  ): Promise<{ fileKey: string; publicUrl: string }> {
    if (!this.storageService.isConfigured()) {
      return {
        fileKey: `${folder}/${filename}`,
        publicUrl: `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`,
      };
    }

    const { fileKey, publicUrl } = await this.storageService.getPresignedUploadUrl(
      companyId,
      filename,
      'text/html',
      folder,
    );

    return { fileKey, publicUrl };
  }
}
