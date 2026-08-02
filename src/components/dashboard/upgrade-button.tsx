"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BRAND_HEX, loadRazorpayScript } from "@/lib/razorpay";
import { recordLocalPayment } from "@/lib/local-payments";
import { SITE } from "@/lib/constants";
import { useAuth } from "@/components/providers/auth-provider";
import { useListingQuota } from "@/components/providers/listing-quota-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OrderResponse {
  demo: boolean;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string | null;
  planId: string;
  planName: string;
}

/**
 * Handles the full membership checkout: create a Razorpay order, open
 * checkout (UPI apps like PhonePe/Google Pay/Paytm, cards and netbanking all
 * appear inside it automatically), verify the payment server-side, then
 * unlock the plan's monthly quota. Falls back to a simulated instant
 * success when Razorpay keys are not configured, so the flow is fully
 * testable without a merchant account.
 */
export function UpgradeButton({
  planId,
  planName,
  price,
  className,
  children,
}: {
  planId: string;
  planName: string;
  price: number;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { upgradeToPlan } = useListingQuota();
  const [busy, setBusy] = useState(false);

  const pay = async () => {
    setBusy(true);
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      if (!orderRes.ok) {
        const err = (await orderRes.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(err?.error ?? "Could not start payment");
      }

      const order = (await orderRes.json()) as OrderResponse;

      const complete = async (payload: {
        paymentId?: string;
        signature?: string;
      }) => {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            demo: order.demo,
            orderId: order.orderId,
            paymentId: payload.paymentId,
            signature: payload.signature,
            planId,
          }),
        });

        if (!verifyRes.ok) {
          const err = (await verifyRes.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(err?.error ?? "Payment could not be verified");
        }

        upgradeToPlan(planId);
        recordLocalPayment({
          description: `${planName} membership · ${new Date().toLocaleString("en-IN", { month: "long", year: "numeric" })}`,
          amount: price,
          method: order.demo ? "Demo (no Razorpay keys set)" : "Razorpay",
        });

        toast.success(`Upgraded to ${planName}`, {
          description: order.demo
            ? "Simulated payment — add Razorpay keys to charge real cards/UPI."
            : "Payment confirmed. Your new monthly quota is active.",
        });

        router.push("/dashboard/payments");
      };

      if (order.demo) {
        // No merchant account configured — simulate the gateway round trip.
        await complete({});
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load the payment gateway");
      }

      const razorpay = new window.Razorpay({
        key: order.keyId ?? "",
        amount: order.amount,
        currency: order.currency,
        name: SITE.name,
        description: `${planName} membership`,
        order_id: order.orderId,
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone,
        },
        theme: { color: BRAND_HEX },
        handler: (response) => {
          void complete({
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          }).catch((error) => {
            toast.error("Payment succeeded but verification failed", {
              description:
                error instanceof Error ? error.message : "Please contact support.",
            });
          });
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });

      razorpay.open();
    } catch (error) {
      toast.error("Payment failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button onClick={pay} disabled={busy} className={cn(className)}>
      {busy && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Button>
  );
}
