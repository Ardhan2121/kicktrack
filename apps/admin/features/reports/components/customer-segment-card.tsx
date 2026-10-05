import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Users } from "lucide-react";
import { SegmentDonut } from "./segment-donut-chart";
import { TopCustomers } from "./top-customers";

export function CustomerSegmentCard() {
  return (
    <Card className="xl:col-span-5">
      <CardHeader>
        <CardTitle>Segmen pelanggan</CardTitle>
        <CardDescription>Hanya booking selesai yang dihitung.</CardDescription>
        <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
          <Users />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <SegmentDonut />
        <TopCustomers />
      </CardContent>
    </Card>
  );
}
