// Parses Venmo transaction history CSV exports.
//
// Venmo's CSV format has a few quirks: there are 2-3 header/preamble rows
// before the actual column header, and "Amount (total)" is a string like
// "- $250.00" or "+ $25.00".

export interface VenmoTransaction {
  id: string;
  datetime: Date;
  type: string;
  status: string;
  note: string;
  from: string;
  to: string;
  amount: number; // signed: negative = money out, positive = money in
  fundingSource: string;
}

function parseAmount(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9.\-+]/g, "");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

// Splits a single CSV line, respecting double-quoted fields.
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function parseVenmoCsv(csv: string): VenmoTransaction[] {
  const rawLines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (rawLines.length === 0) return [];

  // Find the header row — Venmo prepends an "Account Statement" preamble
  // before the real columns. The header row contains "Datetime" and "Amount (total)".
  const headerIdx = rawLines.findIndex(
    (l) => l.includes("Datetime") && l.toLowerCase().includes("amount")
  );
  if (headerIdx < 0) return [];

  const header = splitCsvLine(rawLines[headerIdx]);
  const col = (name: string) =>
    header.findIndex((h) => h.toLowerCase() === name.toLowerCase());

  const idIdx = col("ID");
  const dtIdx = col("Datetime");
  const typeIdx = col("Type");
  const statusIdx = col("Status");
  const noteIdx = col("Note");
  const fromIdx = col("From");
  const toIdx = col("To");
  const amtIdx = header.findIndex((h) =>
    h.toLowerCase().startsWith("amount (total)")
  );
  const fundIdx = col("Funding Source");

  const transactions: VenmoTransaction[] = [];
  for (let i = headerIdx + 1; i < rawLines.length; i++) {
    const cells = splitCsvLine(rawLines[i]);
    // Skip summary/balance rows that don't have an ID or datetime
    const id = idIdx >= 0 ? cells[idIdx] : "";
    const dt = dtIdx >= 0 ? cells[dtIdx] : "";
    if (!id || !dt) continue;

    const datetime = new Date(dt);
    if (isNaN(datetime.getTime())) continue;

    transactions.push({
      id,
      datetime,
      type: typeIdx >= 0 ? cells[typeIdx] : "",
      status: statusIdx >= 0 ? cells[statusIdx] : "",
      note: noteIdx >= 0 ? cells[noteIdx] : "",
      from: fromIdx >= 0 ? cells[fromIdx] : "",
      to: toIdx >= 0 ? cells[toIdx] : "",
      amount: amtIdx >= 0 ? parseAmount(cells[amtIdx]) : 0,
      fundingSource: fundIdx >= 0 ? cells[fundIdx] : "",
    });
  }
  return transactions;
}

// Returns Venmo "Payment" transactions where money was sent out (negative amount)
// and the recipient name loosely matches the employee name.
export function filterPaymentsToEmployee(
  transactions: VenmoTransaction[],
  employeeName: string
): VenmoTransaction[] {
  const needle = employeeName.trim().toLowerCase();
  return transactions.filter((t) => {
    if (t.type.toLowerCase() !== "payment") return false;
    if (t.amount >= 0) return false; // money out only
    if (!needle) return true;
    return t.to.toLowerCase().includes(needle);
  });
}
