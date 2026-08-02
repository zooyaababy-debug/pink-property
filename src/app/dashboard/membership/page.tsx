"use client";

import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MEMBERSHIP_PLANS } from "@/lib/constants";
import { formatDate, formatINR } from "@/lib/format";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { cn } from "@/lib/utils";
import { useListingQuota } from "@/components/providers/listing-quota-provider";
import { UpgradeButton } from "@/components/dashboard/upgrade-button";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const FAQS = [
  {
    q: "Can I change plans mid-cycle?",
    a: "Yes. Upgrades take effect immediately and unlock the new plan's monthly quota right away. Downgrades apply from the next billing date.",
  },
  {
    q: "What counts as a featured slot?",
    a: "A featured listing appears above organic results in its locality and carries a gold badge. Slots can be moved between listings any time.",
  },
  {
    q: "What happens when I use up my monthly listings?",
    a: "You can wait for the quota to reset on the 1st of next month, or upgrade instantly to a plan with a higher monthly allowance.",
  },
  {
    q: "Is there a contract?",
    a: "No. All plans are monthly and can be cancelled from this page. Your listings stay live until the end of the paid period.",
  },
];

export default function MembershipPage() {
  const {
    ready,
    planId,
    planName,
    postedThisMonth,
    monthlyLimit,
    remaining,
    resetsAt,
    upgradeToPlan,
  } = useListingQuota();

  const currentPlan =
    MEMBERSHIP_PLANS.find((p) => p.id === planId) ?? MEMBERSHIP_PLANS[0];
  const usagePct = ready ? Math.min(100, (postedThisMonth / monthlyLimit) * 100) : 0;

  return (
    <>
      <DashboardHeader
        title="Membership plans"
        description="More listings every month, better placement and analytics that show what is working."
      />

      {!isRazorpayConfigured && (
        <div className="bg-gold/12 text-gold-foreground dark:text-gold mb-6 flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <span>
            Razorpay keys are not configured, so upgrades run in demo mode —
            the whole flow works, but no real card/UPI charge happens. Add
            RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to accept real payments.
          </span>
        </div>
      )}

      {/* Current plan --------------------------------------------------- */}
      <Card className="bg-brand-gradient shadow-soft-lg mb-8 border-0 text-white">
        <CardContent className="py-6">
          <div className="flex flex-wrap items-center gap-5">
            <span className="glass flex size-12 items-center justify-center rounded-2xl">
              <Crown className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-white/70 uppercase">
                Current plan
              </p>
              <h2 className="font-heading text-xl font-extrabold">{planName}</h2>
              <p className="mt-1 text-sm text-white/80">
                {currentPlan.price === 0
                  ? "Free forever"
                  : `${formatINR(currentPlan.price)} per month`}{" "}
                · {monthlyLimit} listings per month
              </p>
            </div>
            {planId !== "starter" && (
              <Button
                variant="outline"
                onClick={() => {
                  upgradeToPlan("starter");
                  toast.info("Moved to Starter", {
                    description: "This takes effect immediately in this demo.",
                  });
                }}
                className="shrink-0 border-white/40 bg-transparent font-semibold text-white hover:bg-white/15"
              >
                Downgrade to free
              </Button>
            )}
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs text-white/80">
              <span>
                {ready ? postedThisMonth : "…"} of {monthlyLimit} used this month
              </span>
              <span>{ready ? remaining : "…"} remaining</span>
            </div>
            <Progress value={usagePct} trackClassName="h-2 bg-white/20" indicatorClassName="bg-white" />
            <p className="mt-2 text-xs text-white/70">
              Resets on {formatDate(resetsAt.toISOString())}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Plans ---------------------------------------------------------- */}
      <div className="grid gap-5 lg:grid-cols-3">
        {MEMBERSHIP_PLANS.map((plan) => {
          const isCurrent = plan.id === planId;
          return (
            <Card
              key={plan.id}
              className={cn(
                "shadow-soft relative flex flex-col",
                plan.highlight && "border-brand shadow-glow ring-brand/20 ring-2",
              )}
            >
              {plan.highlight && (
                <Badge className="bg-gold text-gold-foreground absolute -top-3 left-1/2 -translate-x-1/2 border-0 font-bold">
                  <Sparkles className="size-3.5" /> Most popular
                </Badge>
              )}

              <CardContent className="flex flex-1 flex-col py-7">
                <h3 className="font-heading text-lg font-bold">{plan.name}</h3>

                <p className="font-heading mt-3 text-3xl font-extrabold">
                  {plan.price === 0 ? "Free" : formatINR(plan.price)}
                  {plan.price > 0 && (
                    <span className="text-muted-foreground text-sm font-medium">
                      /month
                    </span>
                  )}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {plan.listings} listings every month
                </p>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <span className="bg-success/12 text-success mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                        <Check className="size-3" />
                      </span>
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <Button disabled className="mt-7 w-full font-semibold">
                    Current plan
                  </Button>
                ) : plan.price === 0 ? (
                  <Button
                    variant="outline"
                    className="mt-7 w-full font-semibold"
                    onClick={() => {
                      upgradeToPlan("starter");
                      toast.info("Moved to Starter");
                    }}
                  >
                    Switch to free
                  </Button>
                ) : (
                  <UpgradeButton
                    planId={plan.id}
                    planName={plan.name}
                    price={plan.price}
                    className="bg-brand-gradient mt-7 w-full font-semibold text-white"
                  >
                    Upgrade · {formatINR(plan.price)}
                  </UpgradeButton>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQs ----------------------------------------------------------- */}
      <section className="mt-10">
        <h2 className="font-heading mb-4 text-lg font-bold">
          Common questions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {FAQS.map((f) => (
            <Card key={f.q} className="shadow-soft">
              <CardContent className="py-5">
                <p className="text-sm font-semibold">{f.q}</p>
                <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                  {f.a}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
