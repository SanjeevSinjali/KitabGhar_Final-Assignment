import type { Metadata } from "next";
import { Suspense } from "react";
import RequireAuth from "@/components/RequireAuth";
import CallbackView from "./CallbackView";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentCallbackPage() {
  return (
    <RequireAuth>
      <Suspense>
        <CallbackView />
      </Suspense>
    </RequireAuth>
  );
}
