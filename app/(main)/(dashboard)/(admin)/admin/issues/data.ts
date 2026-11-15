// app/(main)/(dashboard)/(admin)/admin/issues/data.ts
// Temporary mock data. API connect korle ei file delete kore dite paren.

export type IssueType = "Missed Trash" | "Overflowing Bag";
export type IssueStatus = "Submitted" | "Under review" | "Resolved" | "Closed";

export interface Issue {
  id: string;
  unit: string; // card title
  type: IssueType; // card badge
  property: string;
  location: string; // "Building A - Floor 1"
  issueType: string; // details: "Trash not collected"
  reporter: string;
  building: string; // details: "Building A • Floor 2"
  unitNo: string;
  date: string; // details: "Sep 29, 2026 • 8:42 PM"
  submittedAt: string; // timeline: "Sep 29, 8:42 PM"
  description: string;
  status: IssueStatus;
}

const types: IssueType[] = [
  "Missed Trash",
  "Overflowing Bag",
  "Missed Trash",
  "Missed Trash",
  "Missed Trash",
  "Overflowing Bag",
  "Overflowing Bag",
  "Missed Trash",
];

export const issues: Issue[] = types.map((type, i) => ({
  id: `ISS-${1001 + i}`,
  unit: "Unit A101",
  type,
  property: "Sunset Ridge Apartments",
  location: "Building A - Floor 1",
  issueType: "Trash not collected",
  reporter: "Tenant • Aisha Khan",
  building: "Building A • Floor 2",
  unitNo: "204",
  date: "Sep 29, 2026 • 8:42 PM",
  submittedAt: "Sep 29, 8:42 PM",
  description: "My bin was outside by 7 PM but was not picked up tonight.",
  status: "Under review" as IssueStatus,
}));