"use client";

import { useMemo, useState } from "react";
import { Calculator, IndianRupee } from "lucide-react";
import { amortisationByYear, calculateEmi, registrationCosts } from "@/lib/finance";
import { formatINR, formatPrice } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider, sliderNumber } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function EmiCalculator({
  price,
  state,
}: {
  price: number;
  state?: string;
}) {
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const loan = Math.max(0, Math.round(price * (1 - downPct / 100)));
  const result = useMemo(
    () => calculateEmi(loan, rate, years),
    [loan, rate, years],
  );
  const schedule = useMemo(
    () => amortisationByYear(loan, rate, years),
    [loan, rate, years],
  );
  const costs = useMemo(() => registrationCosts(price, state), [price, state]);

  const principalShare =
    result.totalPayable > 0
      ? Math.round((result.principal / result.totalPayable) * 100)
      : 0;

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="bg-brand/10 text-brand flex size-8 items-center justify-center rounded-lg">
            <Calculator className="size-4" />
          </span>
          EMI calculator
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="emi">
          <TabsList className="mb-5 w-full">
            <TabsTrigger value="emi" className="flex-1">
              Monthly EMI
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex-1">
              Yearly breakup
            </TabsTrigger>
            <TabsTrigger value="costs" className="flex-1">
              Buying costs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="emi" className="space-y-6">
            <ControlRow
              label="Down payment"
              value={`${downPct}% · ${formatPrice(price - loan)}`}
            >
              <Slider
                value={[downPct]}
                min={10}
                max={80}
                step={5}
                onValueChange={(v) => setDownPct(sliderNumber(v))}
                aria-label="Down payment percentage"
              />
            </ControlRow>

            <ControlRow label="Interest rate" value={`${rate.toFixed(2)}% p.a.`}>
              <div className="flex items-center gap-3">
                <Slider
                  value={[rate]}
                  min={6}
                  max={14}
                  step={0.05}
                  onValueChange={(v) => setRate(sliderNumber(v))}
                  aria-label="Interest rate"
                  className="flex-1"
                />
                <Input
                  type="number"
                  step="0.05"
                  value={rate}
                  onChange={(e) =>
                    setRate(Math.min(14, Math.max(6, Number(e.target.value) || 0)))
                  }
                  aria-label="Interest rate value"
                  className="h-9 w-20 text-xs"
                />
              </div>
            </ControlRow>

            <ControlRow label="Loan tenure" value={`${years} years`}>
              <Slider
                value={[years]}
                min={5}
                max={30}
                step={1}
                onValueChange={(v) => setYears(sliderNumber(v))}
                aria-label="Loan tenure in years"
              />
            </ControlRow>

            <div className="bg-brand-gradient rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold tracking-wide text-white/75 uppercase">
                Your monthly EMI
              </p>
              <p className="font-heading mt-1 flex items-center text-3xl font-extrabold">
                <IndianRupee className="size-6" />
                {result.emi.toLocaleString("en-IN")}
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
                <div
                  className="bg-gold h-full rounded-full transition-all duration-500"
                  style={{ width: `${principalShare}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-xs text-white/85">
                <span>Principal {principalShare}%</span>
                <span>Interest {100 - principalShare}%</span>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-3 text-center">
              <Stat label="Loan amount" value={formatPrice(result.principal)} />
              <Stat label="Total interest" value={formatPrice(result.totalInterest)} />
              <Stat label="Total payable" value={formatPrice(result.totalPayable)} />
            </dl>
          </TabsContent>

          <TabsContent value="schedule">
            <div className="max-h-80 overflow-y-auto rounded-xl border">
              <Table>
                <TableHeader className="bg-secondary sticky top-0">
                  <TableRow>
                    <TableHead className="w-16">Year</TableHead>
                    <TableHead className="text-right">Principal</TableHead>
                    <TableHead className="text-right">Interest</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedule.map((row) => (
                    <TableRow key={row.year}>
                      <TableCell className="font-semibold">{row.year}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPrice(row.principalPaid)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPrice(row.interestPaid)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPrice(row.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">
              Assumes a constant rate for the full tenure and no prepayment.
              Prepaying in the early years removes far more interest than the
              same amount later.
            </p>
          </TabsContent>

          <TabsContent value="costs" className="space-y-3">
            <CostRow label="Property price" value={formatINR(price)} />
            <CostRow
              label={`Stamp duty (${state === "Maharashtra" ? "6%" : "5.5%"})`}
              value={formatINR(costs.stampDuty)}
            />
            <CostRow label="Registration charges" value={formatINR(costs.registration)} />
            <CostRow
              label="Total outgo"
              value={formatINR(price + costs.total)}
              emphasis
            />
            <p className="text-muted-foreground pt-1 text-xs">
              Indicative only. Stamp duty varies by state, by gender of the
              buyer in several states, and by whether the property is a first
              registration or a resale.
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function ControlRow({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <Label className="text-muted-foreground text-xs font-semibold">
          {label}
        </Label>
        <span className="text-sm font-bold">{value}</span>
      </div>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-secondary rounded-xl px-2 py-3">
      <dt className="text-muted-foreground text-[0.68rem] font-medium">
        {label}
      </dt>
      <dd className="font-heading mt-0.5 text-sm font-extrabold">{value}</dd>
    </div>
  );
}

function CostRow({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={
        emphasis
          ? "bg-brand/10 text-brand flex items-center justify-between rounded-xl px-4 py-3 font-bold"
          : "flex items-center justify-between border-b pb-3 text-sm"
      }
    >
      <span className={emphasis ? "" : "text-muted-foreground"}>{label}</span>
      <span className={emphasis ? "" : "font-semibold tabular-nums"}>{value}</span>
    </div>
  );
}
