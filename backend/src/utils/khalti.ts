import { AppError } from "./AppError";

const base = () => process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";

function headers() {
  const key = process.env.KHALTI_SECRET_KEY;
  if (!key) throw new AppError(500, "Khalti isn't set up yet.");
  return { Authorization: `Key ${key}`, "Content-Type": "application/json" };
}

async function call<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${base()}${path}`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000), // give up after 15 seconds
    });
  } catch {
    throw new AppError(503, "Khalti isn't responding right now. Please try again in a minute.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Khalti error:", res.status, data);
    throw new AppError(502, "Khalti couldn't start the payment. Please try again.");
  }
  return data as T;
}

export type InitiateResult = { pidx: string; payment_url: string; expires_at: string };

// Step 1: ask Khalti for a payment page
export function initiatePayment(opts: {
  amountRupees: number;
  orderId: string;
  orderName: string;
  customer: { name: string; email: string };
}) {
  const frontend = process.env.FRONTEND_URL || "http://localhost:3000";
  return call<InitiateResult>("/epayment/initiate/", {
    return_url: `${frontend}/payment/callback`,
    website_url: frontend,
    amount: opts.amountRupees * 100, // Khalti counts in paisa
    purchase_order_id: opts.orderId,
    purchase_order_name: opts.orderName.slice(0, 100),
    customer_info: { name: opts.customer.name, email: opts.customer.email },
  });
}

export type LookupResult = {
  pidx: string;
  total_amount: number;
  status: "Completed" | "Pending" | "Initiated" | "Refunded" | "Expired" | "User canceled" | "Partially Refunded";
  transaction_id: string | null;
};

// Step 2: ask Khalti directly whether the payment really went through
export function lookupPayment(pidx: string) {
  return call<LookupResult>("/epayment/lookup/", { pidx });
}
