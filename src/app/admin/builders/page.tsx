import Link from "next/link";
import { ExternalLink, ShieldCheck, Star } from "lucide-react";
import { BUILDERS } from "@/lib/data/builders";
import { projectsByBuilder } from "@/lib/data/projects";
import { AdminHeader } from "@/components/admin/admin-shell";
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

export default function AdminBuildersPage() {
  return (
    <>
      <AdminHeader
        title="Builder management"
        description={`${BUILDERS.length} developers onboarded, all RERA verified.`}
        action={
          <Button className="bg-brand-gradient font-semibold text-white">
            Onboard builder
          </Button>
        }
      />

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary">
                <TableRow>
                  <TableHead>Builder</TableHead>
                  <TableHead>Headquarters</TableHead>
                  <TableHead className="text-right">Delivered</TableHead>
                  <TableHead className="text-right">Ongoing</TableHead>
                  <TableHead className="text-right">On platform</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead>RERA</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {BUILDERS.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="bg-brand-gradient flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white">
                          {b.logo}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{b.name}</p>
                          <p className="text-muted-foreground text-xs">
                            Est. {b.establishedYear}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{b.headquarters}</TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {b.projectsCompleted}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {b.projectsOngoing}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {projectsByBuilder(b.id).length}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Star className="fill-gold text-gold size-3.5" />
                        {b.rating}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-success/12 text-success border-0">
                        <ShieldCheck className="size-3.5" /> Registered
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/builders/${b.slug}`}>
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
