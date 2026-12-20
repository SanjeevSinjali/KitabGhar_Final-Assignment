import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFoundContent from "@/components/NotFoundContent";

export const metadata = { title: "Page not found" };

// Addresses that don't exist at all (e.g. /abc): add header + footer ourselves
export default function NotFound() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main id="main" className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </>
  );
}
