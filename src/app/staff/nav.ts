const PERSON = "M12 11a4 4 0 100-8 4 4 0 000 8zM5 21c0-4 3-6 7-6s7 2 7 6"

export const NAV = [
  {
    group: "Overview",
    items: [
      { id: "home", label: "Home", href: "/staff", icon: "M4 11l8-7 8 7M6 10v10h12V10" },
      { id: "calendar", label: "Calendar", href: "/staff/calendar", icon: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" },
    ],
  },
  {
    group: "Talent",
    items: [
      { id: "models", label: "Models", href: "/staff?tab=available&type=model", icon: PERSON },
      { id: "influencers", label: "Influencers", href: "/staff?tab=available&type=influencer", icon: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" },
      { id: "add", label: "Add model", href: "/staff/add", icon: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6" },
    ],
  },
  {
    group: "Onboarding",
    items: [
      { id: "signups", label: "New sign-ups", href: "/staff?tab=signups", icon: "M12 5v14M5 12h14" },
      { id: "rejected", label: "Rejected", href: "/staff?tab=rejected", icon: "M6 6l12 12M18 6L6 18" },
    ],
  },
  {
    group: "Business",
    items: [
      { id: "bookings", label: "Requests", href: "/staff?tab=bookings", icon: "M4 6h16v12H4zM4 7l8 6 8-6" },
    ],
  },
]
