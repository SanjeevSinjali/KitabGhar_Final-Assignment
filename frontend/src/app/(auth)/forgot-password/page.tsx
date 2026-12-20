import type { Metadata } from "next";
import ForgotFlow from "./ForgotFlow";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return <ForgotFlow />;
}
