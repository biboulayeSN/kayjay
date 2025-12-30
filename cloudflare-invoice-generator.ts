// ============================================================================
// CLOUDFLARE WORKER - Invoice PDF Generation
// ============================================================================
// File: src/invoice-generator.ts
// Purpose: Generate PDFs for invoices on the edge (Cloudflare Workers)
// Usage: POST /api/invoice with order data
// ============================================================================

import PDFDocument from 'pdfkit';

interface InvoiceData {
  invoice_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  items: Array<{
    product_name: string;
    quantity: number;
    unit_price: number;
    total: number;
  }>;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  total: number;
  store_name: string;
  store_phone: string;
  created_at: string;
}

/**
 * Generate PDF Invoice
 * Called from Majay backend when order is confirmed
 */
export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      bufferPages: true
    });

    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text(invoiceData.store_name, { align: 'center' });
    doc.fontSize(10).font('Helvetica').text(`📞 ${invoiceData.store_phone}`, { align: 'center' });
    doc.moveDown();

    // Invoice Title & Number
    doc.fontSize(14).font('Helvetica-Bold').text(`FACTURE #${invoiceData.invoice_number}`);
    doc.fontSize(10).text(`Date: ${new Date(invoiceData.created_at).toLocaleDateString('fr-FR')}`);
    doc.moveDown();

    // Customer Info
    doc.fontSize(10).font('Helvetica-Bold').text('CLIENT:');
    doc.font('Helvetica')
      .text(`${invoiceData.customer_name}`)
      .text(`📞 ${invoiceData.customer_phone}`)
      .text(`📍 ${invoiceData.customer_address || 'N/A'}`);
    doc.moveDown();

    // Items Table
    doc.fontSize(10).font('Helvetica-Bold');
    const y = doc.y;
    const columns = [
      { label: 'Produit', x: 50, width: 200 },
      { label: 'Qté', x: 250, width: 50 },
      { label: 'Prix Unit.', x: 300, width: 80 },
      { label: 'Total', x: 380, width: 80 }
    ];

    columns.forEach(col => {
      doc.text(col.label, col.x, y);
    });

    doc.font('Helvetica').fontSize(9);
    let itemY = y + 20;

    invoiceData.items.forEach((item) => {
      doc.text(item.product_name.substring(0, 20), 50, itemY, { width: 200 });
      doc.text(`${item.quantity}`, 250, itemY);
      doc.text(`${item.unit_price} CFA`, 300, itemY);
      doc.text(`${item.total} CFA`, 380, itemY);
      itemY += 20;
    });

    // Totals Section
    doc.moveTo(50, itemY + 10).lineTo(500, itemY + 10).stroke();
    itemY += 20;

    doc.fontSize(10).font('Helvetica');
    doc.text(`Sous-total:`, 300, itemY);
    doc.text(`${invoiceData.subtotal} CFA`, 380, itemY);

    if (invoiceData.delivery_fee > 0) {
      itemY += 15;
      doc.text(`Livraison:`, 300, itemY);
      doc.text(`${invoiceData.delivery_fee} CFA`, 380, itemY);
    }

    if (invoiceData.discount_amount > 0) {
      itemY += 15;
      doc.text(`Remise:`, 300, itemY);
      doc.text(`-${invoiceData.discount_amount} CFA`, 380, itemY);
    }

    itemY += 15;
    doc.font('Helvetica-Bold').fontSize(12);
    doc.text(`TOTAL:`, 300, itemY);
    doc.text(`${invoiceData.total} CFA`, 380, itemY);

    // Footer
    doc.moveDown(2);
    doc.fontSize(8).font('Helvetica').text('Merci pour votre achat! / Powered by Majay', { align: 'center' });

    doc.end();
  });
}

/**
 * Cloudflare Worker Fetch Handler
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // POST /api/invoice - Generate and return PDF
    if (path === '/api/invoice' && request.method === 'POST') {
      try {
        const invoiceData = (await request.json()) as InvoiceData;

        // Validate data
        if (!invoiceData.invoice_number || !invoiceData.items) {
          return new Response(JSON.stringify({ error: 'Missing required fields' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        // Generate PDF
        const pdfBuffer = await generateInvoicePDF(invoiceData);

        // Upload to R2
        const fileName = `invoices/${invoiceData.invoice_number}.pdf`;
        await env.MAJAY_BUCKET.put(fileName, pdfBuffer, {
          httpMetadata: {
            contentType: 'application/pdf',
            contentDisposition: `attachment; filename="${invoiceData.invoice_number}.pdf"`
          }
        });

        // Return PDF URL
        const pdfUrl = `https://majay-cdn.example.com/${fileName}`;
        return new Response(JSON.stringify({ success: true, url: pdfUrl }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });

      } catch (error) {
        return new Response(JSON.stringify({ error: 'PDF generation failed' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // GET /api/invoice/:id - Download existing PDF
    if (path.startsWith('/api/invoice/') && request.method === 'GET') {
      const invoiceNumber = path.split('/').pop();
      const fileName = `invoices/${invoiceNumber}.pdf`;

      try {
        const file = await env.MAJAY_BUCKET.get(fileName);

        if (!file) {
          return new Response('Not found', { status: 404 });
        }

        return new Response(file.body, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${invoiceNumber}.pdf"`,
            'Cache-Control': 'public, max-age=86400'
          }
        });
      } catch (error) {
        return new Response('Error retrieving PDF', { status: 500 });
      }
    }

    return new Response('Not found', { status: 404 });
  }
};

interface Env {
  MAJAY_BUCKET: R2Bucket;
  ENVIRONMENT: string;
  SUPABASE_URL: string;
}
