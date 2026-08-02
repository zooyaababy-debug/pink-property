import { Download, FileBarChart } from "lucide-react";
import {
  REVENUE_SERIES,
  SIGNUP_SERIES,
  TOP_CITIES,
  TRAFFIC_SERIES,
} from "@/lib/data/admin";
import { PROPERTIES } from "@/lib/data/properties";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-shell";
import { Sparkline } from "@/components/dashboard/sparkline";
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

const REPORTS = [
  { name: "Monthly inventory report", period: "July 2026", size: "1.2 MB" },
  { name: "Lead conversion funnel", period: "Q2 2026", size: "840 KB" },
  { name: "Agent performance ranking", period: "July 2026", size: "610 KB" },
  { name: "Revenue and refunds", period: "FY 2026–27 to date", size: "2.1 MB" },
  { name: "Listing verification audit", period: "July 2026", size: "1.7 MB" },
];

export default function AdminReportsPage() {
  const byIntent = {
    buy: PROPERTIES.filter((p) => p.intent === "buy").length,
    rent: PROPERTIES.filter((p) => p.intent === "rent").length,
    commercial: PROPERTIES.filter((p) => p.intent === "commercial").length,
  };
  const total = PROPERTIES.length;

  return (
    <>
      <AdminHeader
        title="Reports"
        description="Scheduled exports and the numbers behind them."
        action={
          <Button variant="outline" size="sm">
            <Download className="size-4" /> Download all
          </Button>
        }
      />

      <div className="mb-6 grid gap-5 lg:grid-cols-3">
        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={TRAFFIC_SERIES} />
            <p className="font-heading mt-2 text-lg font-extrabold">
              {formatNumber(TRAFFIC_SERIES.reduce((a, b) => a + b, 0))}
            </p>
            <p className="text-muted-foreground text-xs">last 12 weeks</p>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Signups</CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={SIGNUP_SERIES} variant="gold" />
            <p className="font-heading mt-2 text-lg font-extrabold">
              {formatNumber(SIGNUP_SERIES.reduce((a, b) => a + b, 0))}
            </p>
            <p className="text-muted-foreground text-xs">last 12 weeks</p>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <Sparkline data={REVENUE_SERIES} />
            <p className="font-heading mt-2 text-lg font-extrabold">
              {formatPrice(REVENUE_SERIES.reduce((a, b) => a + b, 0))}
            </p>
            <p className="text-muted-foreground text-xs">last 12 weeks</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Inventory split</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {(
              [
                ["Residential — sale", byIntent.buy],
                ["Residential — rent", byIntent.rent],
                ["Commercial", byIntent.commercial],
              ] as const
            ).map(([label, count]) => (
              <div key={label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium">{label}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {count} ({Math.round((count / total) * 100)}%)
                  </span>
                </div>
                <div className="bg-secondary h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-brand-gradient h-full rounded-full"
                    style={{ width: `${(count / total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">City performance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Listings</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TOP_CITIES.map((c) => (
                  <TableRow key={c.city}>
                    <TableCell className="text-sm font-medium">
                      {c.city}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {formatNumber(c.listings)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-right text-sm tabular-nums">
                      {c.share}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-soft mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Generated reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {REPORTS.map((r) => (
            <div
              key={r.name}
              className="flex items-center gap-3 border-b pb-3 last:border-0 last:pb-0"
            >
              <span className="bg-brand/10 text-brand flex size-9 shrink-0 items-center justify-center rounded-lg">
                <FileBarChart className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-muted-foreground text-xs">
                  {r.period} · {r.size}
                </p>
              </div>
              <Button variant="ghost" size="sm">
                <Download className="size-3.5" /> Download
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
