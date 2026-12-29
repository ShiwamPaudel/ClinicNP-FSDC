/**
 * The dues block on a printed bill (D-167): the counter's copy says what was
 * left owing that day; a reprint takes later payments into account.
 */
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { InvoiceA4 } from "@/components/print/invoice-a4";
import { formatPaisa } from "@/lib/money";
import type { PrintBill } from "@/lib/print-types";

/** Rs 9,000, Rs 5,000 paid at the counter in cash, Rs 4,000 left on dues. */
function text(duesSince?: PrintBill["duesSince"]): string {
  const bill: PrintBill = {
    company: {
      name: "Sample Clinic",
      address: "",
      phone: "",
      panNo: "",
      ddaNo: "",
      vatRegistered: false,
      invoiceFooter: "",
      logoUrl: null,
    },
    invoiceLabel: "SI-2083/84-000001",
    provisional: false,
    dateBsLong: "3 Poush 2083",
    timeStr: "10:15 AM",
    patientName: "Sample Patient",
    lines: [],
    subtotalPaisa: 900_000,
    billDiscountPaisa: 0,
    vatPaisa: 0,
    totalPaisa: 900_000,
    paymentMethod: "credit",
    tenderedPaisa: 0,
    changePaisa: 0,
    paidNowPaisa: 500_000,
    paidNowMethod: "cash",
    duePaisa: 400_000,
    duesSince,
    userName: "Admin",
  };
  return renderToStaticMarkup(<InvoiceA4 bill={bill} />)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

describe("the dues on a printed bill", () => {
  it("prints what was left owing on the counter's copy", () => {
    const t = text();
    expect(t).toMatch(/Payment Dues Bill no/);
    expect(t).toContain(`Paid (Cash) ${formatPaisa(500_000)}`);
    expect(t).toContain(`Balance due ${formatPaisa(400_000)}`);
    expect(t).not.toContain("Paid later");
  });

  it("prints the same on a reprint when nothing has come in since", () => {
    expect(text({ payments: [], otherPaidPaisa: 0, returnedPaisa: 0, balancePaisa: 400_000 })).toBe(text());
  });

  it("lists every payment with its date, and owes nothing once paid", () => {
    const t = text({
      payments: [
        { dateBsLong: "7 Poush 2083", method: "cash", amountPaisa: 150_000 },
        { dateBsLong: "13 Poush 2083", method: "qr", amountPaisa: 250_000 },
      ],
      otherPaidPaisa: 0,
      returnedPaisa: 0,
      balancePaisa: 0,
    });
    expect(t).toMatch(/Payment Paid Bill no/);
    expect(t).not.toContain("Dues");
    expect(t).toContain(
      `Paid (Cash) ${formatPaisa(500_000)} ` +
        `Paid 7 Poush 2083 (Cash) ${formatPaisa(150_000)} ` +
        `Paid 13 Poush 2083 (QR) ${formatPaisa(250_000)}`,
    );
    expect(t).not.toContain("Paid later");
    expect(t).toContain(`Balance due ${formatPaisa(0)}`);
  });

  it("owes only what is left after a part payment and a return", () => {
    const t = text({
      payments: [{ dateBsLong: "7 Poush 2083", method: "cash", amountPaisa: 200_000 }],
      otherPaidPaisa: 0,
      returnedPaisa: 50_000,
      balancePaisa: 150_000,
    });
    expect(t).toMatch(/Payment Dues Bill no/);
    expect(t).toContain(`Paid 7 Poush 2083 (Cash) ${formatPaisa(200_000)}`);
    expect(t).toContain(`Returned − ${formatPaisa(50_000)}`);
    expect(t).toContain(`Balance due ${formatPaisa(150_000)}`);
  });

  it("still accounts for an old bill marked paid with no payment on record", () => {
    const t = text({ payments: [], otherPaidPaisa: 400_000, returnedPaisa: 0, balancePaisa: 0 });
    expect(t).toContain(`Paid later ${formatPaisa(400_000)}`);
  });
});
