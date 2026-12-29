import { formatPaisa } from "@/lib/money";
import type { PrintBill } from "@/lib/print-types";

const METHOD_LABEL: Record<string, string> = {
  cash: "Cash",
  qr: "QR / digital wallet",
  credit: "Dues",
};

/**
 * invoice-a4.tsx — the bill. One format, on the paper the shop actually has.
 *
 * Family Smile Dental Care Center prints on a normal A4 sheet from a normal office printer, so that is
 * what this is: a full sheet, the shop's own letterhead image across the top,
 * and the invoice underneath it. There is no second format to choose between —
 * a print-format setting is a thing that gets set wrong once and then prints
 * wrong for a year.
 *
 * The header falls back to typed company details when no image is set, so a
 * shop that has not uploaded one yet still gets a complete, legal-looking
 * invoice rather than a blank band.
 */
export function InvoiceA4({ bill }: { bill: PrintBill }) {
  const c = bill.company;
  const hasServices = (bill.serviceLines?.length ?? 0) > 0;
  const hasMedicines = bill.lines.length > 0;

  return (
    <div className="invoice-a4">
      {/* ---- letterhead ---- */}
      {c.logoUrl ? (
        <div className="a4-letterhead">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.logoUrl} alt="" className="a4-letterhead-img" />
        </div>
      ) : (
        <div className="a4-letterhead a4-letterhead-text">
          <div className="shop-name">{c.name || "Pharmacy"}</div>
          <div>
            {[c.address, c.phone ? `Ph: ${c.phone}` : ""]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      )}

      <div className="a4-title">
        {c.vatRegistered ? "TAX INVOICE" : "INVOICE"}
      </div>

      {/* ---- who and when ---- */}
      <div className="a4-meta">
        <div>
          {bill.patient ? (
            <>
              <div>
                <span className="a4-k">Patient</span>
                {bill.patient.patientNo != null
                  ? `P-${String(bill.patient.patientNo).padStart(6, "0")} · `
                  : ""}
                {bill.patient.name}
              </div>
              <div>
                <span className="a4-k">Age / Sex</span>
                {bill.patient.ageSex}
              </div>
            </>
          ) : (
            <div>
              <span className="a4-k">Patient</span>
              {bill.patientName || "—"}
            </div>
          )}
          <div>
            <span className="a4-k">Payment</span>
            {bill.paymentMethod === "credit" && bill.duesSince?.balancePaisa === 0
              ? "Paid"
              : (METHOD_LABEL[bill.paymentMethod] ?? bill.paymentMethod)}
          </div>
        </div>
        <div>
          <div>
            <span className="a4-k">Bill no.</span>
            <b>{bill.invoiceLabel}</b>
          </div>
          <div>
            <span className="a4-k">Date</span>
            {bill.dateBsLong}
          </div>
          <div>
            <span className="a4-k">Time</span>
            {bill.timeStr}
          </div>
        </div>
      </div>

      {/* ---- services above medicines (Design.md §6) ---- */}
      {hasServices && (
        <table className="a4-table">
          <thead>
            <tr>
              <th className="a4-num">#</th>
              <th>Service</th>
              <th>Doctor</th>
              <th className="a4-r">Qty</th>
              <th className="a4-r">Rate</th>
              <th className="a4-r">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bill.serviceLines!.map((l, i) => (
              <tr key={`s-${i}`}>
                <td className="a4-num">{i + 1}</td>
                <td>
                  {l.name}
                  {l.followupNote && (
                    <div className="a4-sub">{l.followupNote}</div>
                  )}
                </td>
                <td>{l.doctorName || "—"}</td>
                <td className="a4-r">{l.qty}</td>
                <td className="a4-r">{formatPaisa(l.ratePaisa)}</td>
                <td className="a4-r">{formatPaisa(l.amountPaisa)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {hasMedicines && (
        <table className="a4-table">
          <thead>
            <tr>
              <th className="a4-num">#</th>
              <th>Medicine</th>
              <th>Batch no.</th>
              <th>Expiry</th>
              <th className="a4-r">Qty</th>
              <th className="a4-r">Rate</th>
              <th className="a4-r">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bill.lines.map((l, i) => (
              <tr key={`m-${i}`}>
                <td className="a4-num">{(hasServices ? bill.serviceLines!.length : 0) + i + 1}</td>
                <td>
                  {l.name}
                  {l.controlled && <span className="a4-rx"> Rx</span>}
                  {l.genericName && <div className="a4-sub">{l.genericName}</div>}
                </td>
                {/* Mandatory on a medicine bill (D-141). One batch per line
                    in both cells, so a medicine taken from two batches prints
                    each batch number level with its own expiry. Expiry is the
                    English month and year, as on the pack (D-142). */}
                <td className="a4-batch">
                  {l.batches.map((b, j) => (
                    <div key={j}>{b.batchNo}</div>
                  ))}
                </td>
                <td className="a4-batch">
                  {l.batches.map((b, j) => (
                    <div key={j}>{b.expiry}</div>
                  ))}
                </td>
                <td className="a4-r">
                  {l.qty} {l.unitName}
                </td>
                <td className="a4-r">{formatPaisa(l.ratePaisa)}</td>
                <td className="a4-r">{formatPaisa(l.amountPaisa)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* ---- totals ---- */}
      <div className="a4-totals">
        <table>
          <tbody>
            <tr>
              <td>Subtotal</td>
              <td className="a4-r">{formatPaisa(bill.subtotalPaisa)}</td>
            </tr>
            {bill.billDiscountPaisa > 0 && (
              <tr>
                <td>Discount</td>
                <td className="a4-r">− {formatPaisa(bill.billDiscountPaisa)}</td>
              </tr>
            )}
            {c.vatRegistered && bill.vatPaisa > 0 && (
              <>
                <tr>
                  <td>Taxable amount</td>
                  <td className="a4-r">
                    {formatPaisa(
                      bill.taxablePaisa ??
                        bill.subtotalPaisa - bill.billDiscountPaisa,
                    )}
                  </td>
                </tr>
                <tr>
                  <td>{bill.vatInclusive ? "VAT 13% (included)" : "VAT 13%"}</td>
                  <td className="a4-r">{formatPaisa(bill.vatPaisa)}</td>
                </tr>
              </>
            )}
            <tr className="a4-grand">
              <td>Total</td>
              <td className="a4-r">{formatPaisa(bill.totalPaisa)}</td>
            </tr>
            {bill.paymentMethod === "cash" && bill.tenderedPaisa > 0 && (
              <>
                <tr>
                  <td>Tendered</td>
                  <td className="a4-r">{formatPaisa(bill.tenderedPaisa)}</td>
                </tr>
                <tr>
                  <td>Change</td>
                  <td className="a4-r">{formatPaisa(bill.changePaisa)}</td>
                </tr>
              </>
            )}
            {/* A bill on dues says what was paid and what is still owed, so
                the patient's copy is the record of their debt. A reprint also
                carries what came in since, and owes what is owed now (D-167). */}
            {bill.paymentMethod === "credit" && bill.duePaisa != null && (
              <>
                <tr>
                  <td>
                    Paid
                    {bill.paidNowMethod && (bill.paidNowPaisa ?? 0) > 0
                      ? ` (${bill.paidNowMethod === "qr" ? "QR" : "Cash"})`
                      : ""}
                  </td>
                  <td className="a4-r">{formatPaisa(bill.paidNowPaisa ?? 0)}</td>
                </tr>
                {bill.duesSince?.payments.map((p, i) => (
                  <tr key={`p-${i}`}>
                    <td>
                      Paid {p.dateBsLong} ({p.method === "qr" ? "QR" : "Cash"})
                    </td>
                    <td className="a4-r">{formatPaisa(p.amountPaisa)}</td>
                  </tr>
                ))}
                {bill.duesSince && bill.duesSince.otherPaidPaisa > 0 && (
                  <tr>
                    <td>Paid later</td>
                    <td className="a4-r">
                      {formatPaisa(bill.duesSince.otherPaidPaisa)}
                    </td>
                  </tr>
                )}
                {bill.duesSince && bill.duesSince.returnedPaisa > 0 && (
                  <tr>
                    <td>Returned</td>
                    <td className="a4-r">
                      − {formatPaisa(bill.duesSince.returnedPaisa)}
                    </td>
                  </tr>
                )}
                <tr className="a4-grand">
                  <td>Balance due</td>
                  <td className="a4-r">
                    {formatPaisa(bill.duesSince?.balancePaisa ?? bill.duePaisa)}
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* The one line after the total. No signature blocks: nobody signs a
          pharmacy counter bill, and two ruled lines at the bottom of every
          sheet is a form asking to be filled in that never is. */}
      {c.invoiceFooter && <div className="a4-thanks">{c.invoiceFooter}</div>}
    </div>
  );
}
