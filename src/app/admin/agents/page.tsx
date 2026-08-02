import Link from "next/link";
import { BadgeCheck, ExternalLink, Star } from "lucide-react";
import { AGENTS } from "@/lib/data/agents";
import { AdminHeader } from "@/components/admin/admin-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminAgentsPage() {
  const verified = AGENTS.filter((a) => a.verified).length;

  return (
    <>
      <AdminHeader
        title="Agent management"
        description={`${AGENTS.length} registered agents · ${verified} verified`}
        action={
          <Button variant="outline" size="sm">
            Verification queue
          </Button>
        }
      />

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary">
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Listings</TableHead>
                  <TableHead className="text-right">Deals</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {AGENTS.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <SmartImage
                          src={a.avatar}
                          alt=""
                          width={72}
                          height={72}
                          sizes="36px"
                          wrapperClassName="size-9 shrink-0 rounded-full"
                          className="size-full"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{a.name}</p>
                          <p className="text-muted-foreground truncate text-xs">
                            {a.agency}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{a.city}</TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {a.activeListings}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {a.dealsClosed}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Star className="fill-gold text-gold size-3.5" />
                        {a.rating}
                      </span>
                    </TableCell>
                    <TableCell>
                      {a.verified ? (
                        <Badge className="bg-success/12 text-success border-0">
                          <BadgeCheck className="size-3.5" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/agents/${a.slug}`}>
                          View <ExternalLink className="size-3.5" />
                        </Link>
                      </Button>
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
