import {
  Baby,
  BatteryCharging,
  Bike,
  Building,
  Camera,
  CarFront,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  Gamepad2,
  Users,
  Landmark,
  Leaf,
  MoveVertical,
  PawPrint,
  Phone,
  Recycle,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Swimming Pool": Waves,
  Gymnasium: Dumbbell,
  Clubhouse: Landmark,
  "24x7 Security": ShieldCheck,
  "Power Backup": BatteryCharging,
  "Covered Parking": CarFront,
  Lift: MoveVertical,
  "Kids Play Area": Baby,
  "Landscaped Garden": Leaf,
  "Jogging Track": Bike,
  "Indoor Games": Gamepad2,
  "Rain Water Harvesting": Droplets,
  Intercom: Phone,
  "Gated Community": Building,
  "CCTV Surveillance": Camera,
  "Visitor Parking": CarFront,
  "Community Hall": Users,
  "Yoga Deck": Sparkles,
  "Pet Friendly": PawPrint,
  "EV Charging": BatteryCharging,
  "Sewage Treatment": Recycle,
  "Fire Safety": Flame,
};

export function AmenitiesGrid({ amenities }: { amenities: string[] }) {
  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-base">
          Amenities
          <span className="text-muted-foreground ml-2 text-sm font-normal">
            ({amenities.length})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3">
          {amenities.map((amenity) => {
            const Icon = ICONS[amenity] ?? Check;
            return (
              <li key={amenity} className="flex items-center gap-2.5 text-sm">
                <span className="bg-success/10 text-success flex size-7 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="size-3.5" />
                </span>
                <span className="text-muted-foreground">{amenity}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
