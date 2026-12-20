import NotFoundContent from "@/components/NotFoundContent";

export const metadata = { title: "Page not found" };

// Missing things inside the site (e.g. /books/123): the site layout already has header + footer
export default function SiteNotFound() {
  return <NotFoundContent />;
}
