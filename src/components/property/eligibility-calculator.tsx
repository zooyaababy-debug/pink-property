"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, TriangleAlert, Wallet } from "lucide-react";
import { calculateEligibility } from "@/lib/finance";
import { formatINR, formatPrice } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider, sliderNumber } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

export function EligibilityCalculator({ price }: { price: number }) {
  const [income, setIncome] = useState(150_000);
  const [existingEmi, setExistingEmi] = useState(0);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const result = useMemo(
    () =>
      calculateEligibility({
        monthlyIncome: income,
        existingEmi,
        annualRate: rate,
        tenureYears: years,
        propertyPrice: price,
      }),
    [income, existingEmi, rate, years, price],
  );

  const covers = result.finalLoan + (result.downPayment ?? 0) >= price;
  const shortfall = Math.max(0, price - result.finalLoan);
  const affordability = Math.min(
    100,
    Math.round((result.eligibleLoan / Math.max(price, 1)) * 100),
  );

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="bg-gold/15 text-gold-foreground dark:text-gold flex size-8 items-center justify-center rounded-lg">
            <Wallet className="size-4" />
          </span>
          Loan eligibility
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="income" className="text-muted-foreground mb-1.5 text-xs font-semibold">
              Net monthly income
            </Label>
            <Input
              id="income"
              type="number"
              inputMode="numeric"
              value={income}
              onChange={(e) => setIncome(Math.max(0, Number(e.target.value) || 0))}
              className="h-10"
            />
          </div>
          <div>
            <Label htmlFor="emi" className="text-muted-foreground mb-1.5 text-xs font-semibold">
              Existing EMIs (monthly)
            </Label>
            <Input
              id="emi"
              type="number"
              inputMode="numeric"
              value={existingEmi}
              onChange={(e) =>
                setExistingEmi(Math.max(0, Number(e.target.value) || 0))
              }
              className="h-10"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex justify-between">
            <Label className="text-muted-foreground text-xs font-semibold">
              Interest rate
            </Label>
            <span className="text-sm font-bold">{rate.toFixed(2)}%</span>
          </div>
          <Slider
            value={[rate]}
            min={6}
            max={14}
            step={0.05}
            onValueChange={(v) => setRate(sliderNumber(v))}
            aria-label="Interest rate"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between">
            <Label className="text-muted-foreground text-xs font-semibold">
              Tenure
            </Label>
            <span className="text-sm font-bold">{years} years</span>
          </div>
          <Slider
            value={[years]}
            min={5}
            max={30}
            step={1}
            onValueChange={(v) => setYears(sliderNumber(v))}
            aria-label="Tenure in years"
          />
        </div>

        {/* Verdict --------------------------------------------------- */}
        <div className="bg-secondary rounded-2xl p-5">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            You are likely eligible for
          </p>
          <p className="font-heading text-brand mt-1 text-2xl font-extrabold">
            {formatPrice(result.finalLoan)}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {formatINR(result.finalLoan)} · max EMI {formatINR(result.maxEmi)}/month
          </p>

          <div className="mt-4">
            <div className="text-muted-foreground mb-1.5 flex justify-between text-xs">
              <span>Covers this property</span>
              <span className="font-semibold">{affordability}%</span>
            </div>
            <Progress value={affordability} trackClassName="h-2" />
          </div>

          <div
            className={
              covers
                ? "text-success mt-4 flex items-start gap-2 text-sm font-medium"
                : "text-destructive mt-4 flex items-start gap-2 text-sm font-medium"
            }
          >
            {covers ? (
              <>
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>
                  Comfortable. You would need {formatPrice(result.downPayment ?? 0)}{" "}
                  as down payment, which is within the usual 20% lenders expect.
                </span>
              </>
            ) : (
              <>
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                <span>
                  Short by roughly {formatPrice(shortfall)}. Extending the
                  tenure, adding a co-applicant or clearing an existing EMI are
                  the three fastest ways to close that gap.
                </span>
              </>
            )}
          </div>
        </div>

        <p className="text-muted-foreground text-xs">
          Calculated at a 50% FOIR and an 80% loan-to-value cap, which is what
          most Indian lenders apply. Your actual sanction depends on credit
          score, employer category and property valuation.
        </p>
      </CardContent>
    </Card>
  );
}
