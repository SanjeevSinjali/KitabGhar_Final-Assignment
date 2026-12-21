import { CheckCircle2, BookPlus, Heart, BadgeCheck, UserRound, AlertTriangle, Megaphone } from "lucide-react";
import type { Notification } from "./types";

// Icon and colour for each kind of notification (from the design)
export const notificationStyle: Record<Notification["type"], { bg: string; fg: string; Icon: typeof Heart }> = {
  payment_completed: { bg: "#E3F2EA", fg: "#17603C", Icon: CheckCircle2 },
  book_listed: { bg: "#ECE8F8", fg: "#3D2C8D", Icon: BookPlus },
  wishlist_add: { bg: "#F8E4EE", fg: "#B0306E", Icon: Heart },
  book_sold: { bg: "#FBEFD9", fg: "#8A4F06", Icon: BadgeCheck },
  profile_update: { bg: "#ECE7DE", fg: "#4A4658", Icon: UserRound },
  refund_needed: { bg: "#FBE4E2", fg: "#B3261E", Icon: AlertTriangle },
  announcement: { bg: "#ECE8F8", fg: "#3D2C8D", Icon: Megaphone },
};
