// Labels for RFP.status, shared by every page that shows one.
// The status itself is set only on the server (submitRfp and reviewRfp).
export const RFP_STATUS = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-700" },
  pending_review: { label: "In review", color: "bg-amber-100 text-amber-800" },
  changes_requested: { label: "Changes requested", color: "bg-orange-100 text-orange-800" },
  active: { label: "Active", color: "bg-green-100 text-green-700" },
  closed: { label: "Closed", color: "bg-red-100 text-red-700" },
  awarded: { label: "Awarded", color: "bg-blue-100 text-blue-700" },
};

export const rfpStatus = (status) => RFP_STATUS[status] || RFP_STATUS.draft;
export const isRfpEditable = (status) => !status || status === "draft" || status === "changes_requested";
