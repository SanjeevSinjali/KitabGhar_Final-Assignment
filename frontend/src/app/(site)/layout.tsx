import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Every normal page: header on top, footer at the bottom
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-[73px] border-b border-line bg-white" />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
