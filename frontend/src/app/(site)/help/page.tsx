import type { Metadata } from "next";
import HelpView from "./HelpView";

export const metadata: Metadata = { title: "Help & FAQ", description: "Quick answers about buying, selling and paying on KitabGhar." };

export default function HelpPage() {
  return <HelpView />;
}
