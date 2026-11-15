// app/(main)/(dashboard)/(admin)/admin/late-pickups/data.ts
// Temporary mock data. API connect korle ei file delete kore dite paren.

export type RequestStatus = "Awaiting Approval" | "Approved" | "Declined";
export type PaymentStatus = "Paid" | "Not paid";

export interface LatePickup {
  id: string;
  tenant: string;
  property: string; // short name (list)
  propertyFull: string; // full name (details)
  building: string; // "Bldg A • F3" (list)
  buildingFull: string; // "Building A • Floor 3" (details)
  unit: string;
  requested: string; // list format
  requestDate: string; // details format
  time: string; // "10:14 PM"
  payment: PaymentStatus;
  status: RequestStatus;
  transactionId: string;
  amount: string;
  method: string;
}

export const latePickups: LatePickup[] = [
  { id: "LP-20481", tenant: "Maria Lopez", property: "Sunset Ridge Apts", propertyFull: "Sunset Ridge Apartments", building: "Bldg A • F3", buildingFull: "Building A • Floor 3", unit: "304", requested: "Oct 2, 10:14 PM", requestDate: "Oct 2, 2026 • 10:14 PM", time: "10:14 PM", payment: "Paid", status: "Awaiting Approval", transactionId: "TX-88231", amount: "$15.00", method: "Apple Pay" },
  { id: "LP-20479", tenant: "James Carter", property: "Sunset Ridge Apts", propertyFull: "Sunset Ridge Apartments", building: "Bldg B • F1", buildingFull: "Building B • Floor 1", unit: "112", requested: "Oct 2, 9:52 PM", requestDate: "Oct 2, 2026 • 9:52 PM", time: "9:52 PM", payment: "Paid", status: "Awaiting Approval", transactionId: "TX-88219", amount: "$15.00", method: "Visa" },
  { id: "LP-20476", tenant: "Priya Nair", property: "Oak Park Residences", propertyFull: "Oak Park Residences", building: "Bldg A • F5", buildingFull: "Building A • Floor 5", unit: "509", requested: "Oct 2, 9:31 PM", requestDate: "Oct 2, 2026 • 9:31 PM", time: "9:31 PM", payment: "Not paid", status: "Awaiting Approval", transactionId: "—", amount: "$15.00", method: "—" },
  { id: "LP-20470", tenant: "Tom Becker", property: "Maple Court", propertyFull: "Maple Court", building: "Bldg C • F2", buildingFull: "Building C • Floor 2", unit: "210", requested: "Oct 2, 9:05 PM", requestDate: "Oct 2, 2026 • 9:05 PM", time: "9:05 PM", payment: "Paid", status: "Awaiting Approval", transactionId: "TX-88190", amount: "$15.00", method: "Mastercard" },
  { id: "LP-20466", tenant: "Aisha Khan", property: "Sunset Ridge Apts", propertyFull: "Sunset Ridge Apartments", building: "Bldg A • F2", buildingFull: "Building A • Floor 2", unit: "204", requested: "Oct 2, 8:47 PM", requestDate: "Oct 2, 2026 • 8:47 PM", time: "8:47 PM", payment: "Paid", status: "Awaiting Approval", transactionId: "TX-88174", amount: "$15.00", method: "Apple Pay" },
  { id: "LP-20459", tenant: "Luis Romero", property: "Lakeview Towers", propertyFull: "Lakeview Towers", building: "Bldg A • F7", buildingFull: "Building A • Floor 7", unit: "715", requested: "Oct 2, 7:58 PM", requestDate: "Oct 2, 2026 • 7:58 PM", time: "7:58 PM", payment: "Paid", status: "Approved", transactionId: "TX-88121", amount: "$15.00", method: "Visa" },
  { id: "LP-20451", tenant: "Sara Ahmed", property: "Oak Park Residences", propertyFull: "Oak Park Residences", building: "Bldg B • F4", buildingFull: "Building B • Floor 4", unit: "406", requested: "Oct 2, 7:20 PM", requestDate: "Oct 2, 2026 • 7:20 PM", time: "7:20 PM", payment: "Not paid", status: "Declined", transactionId: "—", amount: "$15.00", method: "—" },
];  