import { GraduationCap, HeartPulse, Star, TrainFront } from "lucide-react";
import type { NearbyPlace } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Props {
  schools: NearbyPlace[];
  hospitals: NearbyPlace[];
  metro: NearbyPlace[];
}

export function NearbyPlaces({ schools, hospitals, metro }: Props) {
  const groups = [
    { key: "schools", label: "Schools", Icon: GraduationCap, items: schools },
    { key: "hospitals", label: "Hospitals", Icon: HeartPulse, items: hospitals },
    { key: "metro", label: "Metro", Icon: TrainFront, items: metro },
  ];

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-base">What&apos;s nearby</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="schools">
          <TabsList className="mb-4 w-full">
            {groups.map((g) => (
              <TabsTrigger key={g.key} value={g.key} className="flex-1 gap-1.5">
                <g.Icon className="size-4" />
                <span className="hidden sm:inline">{g.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {groups.map((g) => (
            <TabsContent key={g.key} value={g.key} className="space-y-2.5">
              {g.items.map((item) => (
                <div
                  key={item.name}
                  className="bg-secondary/60 flex items-center gap-3 rounded-xl px-3.5 py-3"
                >
                  <span className="bg-brand/10 text-brand flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <g.Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    {item.rating && (
                      <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                        <Star className="fill-gold text-gold size-3" />
                        {item.rating}
                      </p>
                    )}
                  </div>
                  <span className="text-brand shrink-0 text-xs font-bold">
                    {item.distanceKm} km
                  </span>
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>

        <p className="text-muted-foreground mt-4 text-xs">
          Distances are straight-line from the property and rounded to the
          nearest hundred metres.
        </p>
      </CardContent>
    </Card>
  );
}
