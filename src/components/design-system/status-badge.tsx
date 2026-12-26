import {
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  FileEdit,
  Eye,
  CircleCheck,
  CircleOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusType =
  | "present"
  | "absent"
  | "pending"
  | "locked"
  | "published"
  | "draft"
  | "active"
  | "inactive";

interface StatusConfig {
  label: string;
  variant: "present" | "absent" | "pending" | "locked" | "secondary";
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const STATUS_MAP: Record<StatusType, StatusConfig> = {
  present: {
    label: "উপস্থিত",
    variant: "present",
    Icon: CheckCircle2,
  },
  absent: {
    label: "অনুপস্থিত",
    variant: "absent",
    Icon: XCircle,
  },
  pending: {
    label: "বাকি আছে",
    variant: "pending",
    Icon: Clock,
  },
  locked: {
    label: "লক করা",
    variant: "locked",
    Icon: Lock,
  },
  published: {
    label: "প্রকাশিত",
    variant: "present",
    Icon: Eye,
  },
  draft: {
    label: "খসড়া",
    variant: "pending",
    Icon: FileEdit,
  },
  active: {
    label: "সক্রিয়",
    variant: "present",
    Icon: CircleCheck,
  },
  inactive: {
    label: "নিষ্ক্রিয়",
    variant: "locked",
    Icon: CircleOff,
  },
};

interface StatusBadgeProps {
  status: StatusType;
  labelOverride?: string;
  className?: string;
}

/**
 * Unmistakable status indicator: ALWAYS combines Color + Icon + Short Bangla label.
 * Never relies on color alone.
 */
export function StatusBadge({
  status,
  labelOverride,
  className,
}: StatusBadgeProps) {
  const { label, variant, Icon } = STATUS_MAP[status];

  return (
    <Badge
      variant={variant}
      className={cn("w-fit self-start py-1.5 px-3 text-sm", className)}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
      <span>{labelOverride ?? label}</span>
    </Badge>
  );
}
