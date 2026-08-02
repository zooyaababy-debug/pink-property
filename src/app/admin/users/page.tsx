import { BadgeCheck, MoreHorizontal, Search, UserPlus } from "lucide-react";
import { ADMIN_USERS } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-success/12 text-success",
  suspended: "bg-destructive/12 text-destructive",
  pending: "bg-gold/18 text-gold-foreground dark:text-gold",
};

export default function AdminUsersPage() {
  return (
    <>
      <AdminHeader
        title="User management"
        description={`${ADMIN_USERS.length} accounts across buyers, agents, builders and staff.`}
        action={
          <Button className="bg-brand-gradient font-semibold text-white">
            <UserPlus className="size-4" /> Invite user
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input placeholder="Search by name, email or city" className="pl-9" />
        </div>
        {["All", "Users", "Agents", "Builders", "Suspended"].map((f, i) => (
          <Button key={f} variant={i === 0 ? "default" : "outline"} size="sm">
            {f}
          </Button>
        ))}
      </div>

      <Card className="shadow-soft overflow-hidden p-0">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary">
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Listings</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {ADMIN_USERS.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <SmartImage
                          src={u.avatar}
                          alt=""
                          width={72}
                          height={72}
                          sizes="36px"
                          wrapperClassName="size-9 shrink-0 rounded-full"
                          className="size-full"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold">
                            {u.name}
                            {u.verified && (
                              <BadgeCheck className="text-success size-3.5 shrink-0" />
                            )}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{u.city}</TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {u.listings}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {formatDate(u.joinedAt)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`border-0 capitalize ${STATUS_STYLE[u.status]}`}
                      >
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${u.name}`}
                      >
                        <MoreHorizontal className="size-4" />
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
