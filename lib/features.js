import {
  Accessibility,
  Armchair,
  ArrowUpDown,
  Car,
  DoorOpen,
  HelpCircle,
  MinusCircle,
  CheckCircle2,
} from "lucide-react";

/**
 * Accessibility features shown on every listing.
 * Status is always stated in words — never by icon or colour alone.
 * "not-recorded" means nobody has verified it yet; it must never be
 * dressed up as available or unavailable.
 */
export const FEATURES = [
  {
    key: "stepFreeEntry",
    label: "Step-free entry",
    hint: "Can be entered without steps",
    icon: DoorOpen,
    aliases: ["step-free", "step free", "no steps", "level access", "wheelchair"],
  },
  {
    key: "ramp",
    label: "Ramp",
    hint: "Sloped access where there are level changes",
    icon: Accessibility,
    aliases: ["ramp", "ramped", "sloped", "slope"],
  },
  {
    key: "lift",
    label: "Lift / elevator",
    hint: "Step-free movement between floors",
    icon: ArrowUpDown,
    aliases: ["lift", "elevator", "elevators"],
  },
  {
    key: "inclusiveSeating",
    label: "Inclusive seating",
    hint: "Seating usable by wheelchair users and companions",
    icon: Armchair,
    aliases: ["inclusive seating", "wheelchair seating", "accessible seating", "wheelchair"],
  },
  {
    key: "accessibleParking",
    label: "Accessible parking",
    hint: "Parking close to the entry, with room to transfer",
    icon: Car,
    aliases: ["accessible parking", "disabled parking", "reserved parking", "wheelchair parking"],
  },
];

export const STATUSES = {
  available: { label: "Available", icon: CheckCircle2 },
  "not-available": { label: "Not available", icon: MinusCircle },
  "not-recorded": { label: "Not recorded", icon: HelpCircle },
};

export const statusOf = (listing, key) =>
  listing?.features?.[key] ?? "not-recorded";

export const availableFeatures = (listing) =>
  FEATURES.filter((f) => statusOf(listing, f.key) === "available");
