"use client";

import { useEffect, useState } from "react";
import { Download, Receipt } from "lucide-react";
import { PAYMENTS } from "@/lib/data/dashboard";
import { readLocalPayments, type LocalPayment } from "@/lib/local-payments";
import { formatDate, formatINR } from "@/lib/format";
import { useListingQuota } from "@/components/providers/listing-quota-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-success/12 text-success",
  pending: "bg-gold/18 text-gold-foreground dark:text-gold",
  refunded: "bg-muted text-muted-foreground",
};

export default function PaymentsPage() {
  const { resetsAt } = useListingQuota();
  const [live, setLive] = useState<LocalPayment[] | null>(null);

  useEffect(() => setLive(readLocalPayments()), []);

  if (live === null) {
    return (
      <>
        <DashboardHeader
          title="Payment history"
          description="Invoices for memberships, featured slots and promotions."
        />
        <Skeleton className="h-64 rounded-2xl" />
      </>
    );
  }

  // Your real upgrades show first, ahead of the illustrative sample history.
  const rows = [...live, ...PAYMENTS];
  const totalPaid = rows
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <DashboardHeader
        title="Payment history"
        description="Invoices for memberships, featured slots and promotions."
        action={
          <Button variant="outline" size="sm">
            <Download className="size-4" /> Download all
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Summary label="Paid this year" value={formatINR(totalPaid)} />
        <Summary label="Invoices" value={String(rows.length)} />
        <Summary label="Quota resets" value={formatDate(resetsAt.toISOString())} />
      </div>

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary">
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {p.invoice}
                    </TableCell>
                    <TableCell className="text-sm">{p.description}</TableCell>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {formatDate(p.at)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {p.method}
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold tabular-nums">
                      {formatINR(p.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={`border-0 capitalize ${STATUS_STYLE[p.status]}`}
                      >
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Download invoice ${p.invoice}`}
                      >
                        <Receipt className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <p className="text-muted-foreground mt-4 text-xs">
        Invoices include GST where applicable. For a GST-compliant invoice with
        your business details, add your GSTIN under profile settings before the
        billing date.
      </p>
    </>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <Card className="shadow-soft">
      <CardContent className="py-5">
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <p className="font-heading mt-1 text-xl font-extrabold">{value}</p>
      </CardContent>
    </Card>
  );
}
