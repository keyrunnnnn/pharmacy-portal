import {
  Activity,
  Baby,
  Cross,
  Droplets,
  HeartPulse,
  Package,
  Pill,
  ShieldPlus,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";

export function CategoryIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "pill":
      return <Pill className={className} />;
    case "wind":
      return <Wind className={className} />;
    case "activity":
      return <Activity className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "shield-plus":
      return <ShieldPlus className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "cross":
      return <Cross className={className} />;
    case "droplets":
      return <Droplets className={className} />;
    case "baby":
      return <Baby className={className} />;
    case "sun":
      return <Sun className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function DosageFormVisual({
  form,
  className = "w-10 h-10 text-[#13865B]",
}: {
  form: string;
  className?: string;
}) {
  const lower = (form || "").toLowerCase();
  if (lower.includes("syrup") || lower.includes("liquid") || lower.includes("lotion") || lower.includes("wash") || lower.includes("solution")) {
    return <Droplets className={className} strokeWidth={1.6} />;
  }
  if (lower.includes("gel") || lower.includes("cream") || lower.includes("ointment")) {
    return <Sparkles className={className} strokeWidth={1.6} />;
  }
  if (lower.includes("strip") || lower.includes("device")) {
    return <Activity className={className} strokeWidth={1.6} />;
  }
  if (lower.includes("sachet") || lower.includes("powder")) {
    return <Package className={className} strokeWidth={1.6} />;
  }
  return <Pill className={className} strokeWidth={1.6} />;
}
