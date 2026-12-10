import { COMPANY, formatKES } from "@/data/company";
import { SubmittedOrder } from "@/context/StoreContext";

export function downloadOrderReceiptOrInvoice(
  order: SubmittedOrder,
  docType: "RECEIPT" | "INVOICE"
) {
  const logoUrl = `${window.location.origin}/gelwo-logo.svg`;
  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;">${item.name}<br><small style="color:#64748b;">SKU: ${item.sku}</small></td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatKES(item.unitPriceKES)}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatKES(item.unitPriceKES * item.quantity)}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>GELWO ${docType} - ${order.orderRef}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #17152B; margin: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #7C3AED; padding-bottom: 18px; }
    .brand { display: flex; gap: 14px; align-items: center; }
    .brand img { width: 58px; height: 58px; object-fit: contain; }
    .meta { text-align: right; font-size: 12px; color: #475569; }
    .badge { display: inline-block; background: #7C3AED; color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; font-size: 13px; }
    .box { background: #F7F9FC; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #17152B; color: #fff; padding: 10px; text-align: left; }
    .totals { margin-top: 16px; margin-left: auto; width: 280px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand { font-size: 16px; font-weight: bold; color: #7C3AED; border-top: 2px solid #17152B; padding-top: 8px !important; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <img src="${logoUrl}" alt="GELWO Technologies Logo" />
      <div>
        <h2 style="margin:0;color:#17152B;">${COMPANY.name}</h2>
        <div style="font-size:11px;color:#7C3AED;font-weight:bold;">${COMPANY.tagline}</div>
        <div style="font-size:11px;color:#475569;margin-top:4px;">${COMPANY.contact.physicalAddress}</div>
        <div style="font-size:11px;color:#475569;">GPS: ${COMPANY.contact.gps.display} • ${COMPANY.contact.postalAddress}</div>
        <div style="font-size:11px;color:#475569;">Tel: ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} • ${COMPANY.contact.email}</div>
      </div>
    </div>
    <div class="meta">
      <div class="badge">OFFICIAL ${docType}</div>
      <p style="margin:8px 0 2px;"><strong>Ref:</strong> ${order.orderRef}</p>
      <p style="margin:2px 0;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
      <p style="margin:2px 0;"><strong>Status:</strong> ${order.status}</p>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <strong>Billed To:</strong><br/>
      ${order.fullName}${order.organisation ? ` (${order.organisation})` : ""}<br/>
      Tel: ${order.phone}<br/>
      Email: ${order.email}
    </div>
    <div class="box">
      <strong>Delivery / Fulfilment:</strong><br/>
      Method: ${order.fulfilmentMethod.toUpperCase()}<br/>
      ${order.street}, ${order.estate}, ${order.town}, ${order.county}<br/>
      Payment Preference: ${order.paymentPreference}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Item Description</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Unit Price (KES)</th>
        <th style="text-align:right;">Subtotal (KES)</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal:</span><span>${formatKES(order.subtotalKES)}</span></div>
    <div><span>Delivery / Handling:</span><span>${formatKES(order.deliveryFeeKES)}</span></div>
    <div class="grand"><span>Total (KES):</span><span>${formatKES(order.totalKES)}</span></div>
  </div>

  <div class="footer">
    System-generated ${docType.toLowerCase()} by ${COMPANY.name} • Currency: Kenyan Shillings (KES) • ${COMPANY.contact.gps.display}
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `GELWO-${docType}-${order.orderRef}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

