// app/(main)/(dashboard)/(admin)/admin/payments/data.ts
// Temporary mock data. API connect korle ei file delete kore dite paren.

export type PaymentStatus = "Paid" | "Not Paid";

export interface Payment {
  id: string; // transaction id
  unit: string; // list-e "Unit" column
  name: string; // list-e screenshot onujayi "Amount" column-e dekhay
  amount: string;
  status: PaymentStatus;
  date: string; // list format
  fullDate: string; // details format
  tenant: string;
  property: string;
  unitLabel: string; // "Building A • 304"
  requestId: string;
}

export const payments: Payment[] = [
  { id: "TX-88231", unit: "Sunset Ridge Apartments", name: "John Martinez", amount: "$15.00", status: "Paid", date: "10/6/13", fullDate: "Oct 2, 2026 • 10:14 PM", tenant: "Maria Lopez", property: "Sunset Ridge Apartments", unitLabel: "Building A • 304", requestId: "LP-20481" },
  { id: "TX-88219", unit: "Sunset Ridge Apartments", name: "John Martinez", amount: "$15.00", status: "Paid", date: "5/30/14", fullDate: "Oct 2, 2026 • 9:52 PM", tenant: "James Carter", property: "Sunset Ridge Apartments", unitLabel: "Building B • 112", requestId: "LP-20479" },
  { id: "TX-88190", unit: "Sunset Ridge Apartments", name: "John Martinez", amount: "$15.00", status: "Paid", date: "8/15/17", fullDate: "Oct 2, 2026 • 9:05 PM", tenant: "Tom Becker", property: "Maple Court", unitLabel: "Building C • 210", requestId: "LP-20470" },
  { id: "TX-88185", unit: "Sunset Ridge Apartments", name: "John Martinez", amount: "$15.00", status: "Not Paid", date: "12/10/13", fullDate: "Oct 2, 2026 • 9:31 PM", tenant: "Priya Nair", property: "Oak Park Residences", unitLabel: "Building A • 509", requestId: "LP-20476" },
  { id: "TX-88174", unit: "Sunset Ridge Apartments", name: "John Martinez", amount: "$15.00", status: "Paid", date: "5/27/15", fullDate: "Oct 2, 2026 • 8:47 PM", tenant: "Aisha Khan", property: "Sunset Ridge Apartments", unitLabel: "Building A • 204", requestId: "LP-20466" },
];