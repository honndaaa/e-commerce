import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Payment Complete",
  description: "Redirecting to your order history.",
};

export default function AllOrdersPage() {
  redirect("/orders?payment=success");
}
