import Link from "next/link";
import { CalendarCheck, Mail, Phone } from "lucide-react";
import { LEADS } from "@/lib/data/dashboard";
import { PROPERTIES } from "@/lib/data/properties";
import { timeAgo } from "@/lib/format";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-brand/12 text-brand",
  contacted: "bg-gold/18 text-gold-foreground dark:text-gold",
  "visit-scheduled": "bg-success/12 text-success",
  closed: "bg-muted text-muted-foreground",
};

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  "visit-scheduled": "Visit scheduled",
  closed: "Closed",
};

const TABS = ["all", "new", "contacted", "visit-scheduled", "closed"] as const;

export default function LeadsPage() {
  return (
    <>
      <DashboardHeader
        title="Leads"
        description="Every enquiry across your listings, with the property it came from."
      />

      <Tabs defaultValue="all">
        <TabsList className="mb-5 flex-wrap">
          {TABS.map((t) => {
            const count =
              t === "all" ? LEADS.length : LEADS.filter((l) => l.status === t).length;
            return (
              <TabsTrigger key={t} value={t} className="capitalize">
                {t === "all" ? "All" : STATUS_LABEL[t]} ({count})
              </TabsTrigger>
            );
          })}
        </TabsList>

        {TABS.map((tab) => {
          const rows =
            tab === "all" ? LEADS : LEADS.filter((l) => l.status === tab);
          return (
            <TabsContent key={tab} value={tab} className="space-y-4">
              {rows.length === 0 ? (
                <Card className="border-dashed shadow-none">
                  <CardContent className="text-muted-foreground py-12 text-center text-sm">
                    No leads in this stage right now.
                  </CardContent>
                </Card>
              ) : (
                rows.map((lead) => {
                  const property = PROPERTIES.find(
                    (p) => p.id === lead.propertyId,
                  );
                  return (
                    <Card key={lead.id} className="shadow-soft">
                      <CardContent className="py-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="bg-brand/10 text-brand flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold">
                              {lead.name.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold">{lead.name}</p>
                              <p className="text-muted-foreground text-xs">
                                {timeAgo(lead.createdAt)}
                                {property && (
                                  <>
                                    {" · "}
                                    <Link
                                      href={`/property/${property.slug}`}
                                      className="hover:text-brand underline underline-offset-2"
                                    >
                                      {property.locality}, {property.city}
                                    </Link>
                                  </>
                                )}
                              </p>
                            </div>
                          </div>

                          <Badge
                            className={`shrink-0 border-0 ${STATUS_STYLE[lead.status]}`}
                          >
                            {STATUS_LABEL[lead.status]}
                          </Badge>
                        </div>

                        <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                          &ldquo;{lead.message}&rdquo;
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                          <Button asChild size="sm" variant="outline">
                            <a href={`tel:${lead.phone.replace(/\s/g, "")}`}>
                              <Phone className="size-3.5" /> {lead.phone}
                            </a>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <a href={`mailto:${lead.email}`}>
                              <Mail className="size-3.5" /> Email
                            </a>
                          </Button>
                          {lead.status !== "closed" && (
                            <Button
                              size="sm"
                              className="bg-brand-gradient font-semibold text-white"
                            >
                              <CalendarCheck className="size-3.5" /> Schedule visit
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </>
  );
}
