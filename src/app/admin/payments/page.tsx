import { REVENUE_SERIES, ADMIN_PAYMENTS } from "@/lib/data/admin";
import { formatDate, formatINR, formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Sparkline } from "@/components/dashboard/sparkline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  failed: "bg-destructive/12 text-destructive",
  refunded: "bg-muted text-muted-foreground",
};

export default function AdminPaymentsPage() {
  const collected = ADMIN_PAYMENTS.filter((p) => p.status === "paid").reduce(
    (s, p) => s + p.amount,
    0,
  );
  const failed = ADMIN_PAYMENTS.filter((p) => p.status === "failed").length;

  return (
    <>
      <AdminHeader
        title="Payments"
        description="Subscription revenue, boosts and refunds across the platform."
        action={
          <Button variant="outline" size="sm">
            Export CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue trend</CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={REVENUE_SERIES} />
            <div className="mt-4 grid grid-cols-3 gap-3 border-t pt-4">
              <Metric
                label="This month"
                value={formatPrice(REVENUE_SERIES[REVENUE_SERIES.length - 1])}
              />
              <Metric label="Collected today" value={formatINR(collected)} />
              <Metric label="Failed payments" value={String(failed)} />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue mix</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {[
              { label: "Memberships", share: 58 },
              { label: "Featured slots", share: 24 },
              { label: "Advertisements", share: 14 },
              { label: "Verification fees", share: 4 },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium">{row.label}</span>
                  <span className="text-muted-foreground">{row.share}%</span>
                </div>
                <div className="bg-secondary h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-brand-gradient h-full rounded-full"
                    style={{ width: `${row.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary">
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Plan / item</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ADMIN_PAYMENTS.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm font-medium">{p.user}</TableCell>
                    <TableCell className="text-sm">{p.plan}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {p.method}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {formatDate(p.at)}
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold tabular-nums">
                      {formatINR(p.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge className={`border-0 capitalize ${STATUS_STYLE[p.status]}`}>
                        {p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-heading mt-0.5 text-sm font-extrabold">{value}</p>
    </div>
  );
}
