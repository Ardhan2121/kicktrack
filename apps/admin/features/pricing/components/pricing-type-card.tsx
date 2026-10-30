"use client";

import type { FieldType } from "@repo/contracts/fields";
import type { PricingRule } from "@repo/contracts/pricing";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import {
  CircleCheck,
  CircleOff,
  MoreHorizontal,
  Pencil,
  Plus,
} from "lucide-react";

import { formatCurrency } from "@/lib/utils";

import { formatPricingDays } from "../lib/pricing";
import { EntityStatusBadge } from "@/features/shared/entity-status-badge";

interface PricingTypeCardProps {
  fieldType: FieldType;
  rules: PricingRule[];
  onAddRule: (fieldType: FieldType) => void;
  onEditRule: (rule: PricingRule) => void;
  onChangeStatus: (rule: PricingRule) => void;
}

export function PricingTypeCard({
  fieldType,
  rules,
  onAddRule,
  onEditRule,
  onChangeStatus,
}: PricingTypeCardProps) {
  const activeCount = rules.filter((rule) => rule.isActive).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{fieldType.name}</CardTitle>
        <CardDescription>
          {rules.length} aturan, {activeCount} aktif
        </CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddRule(fieldType)}
          >
            <Plus data-icon="inline-start" />
            Tambah tarif
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hari</TableHead>
              <TableHead>Jam</TableHead>
              <TableHead>Harga per sesi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Aksi</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => {
              const StatusIcon = rule.isActive ? CircleOff : CircleCheck;

              return (
                <TableRow key={rule.id}>
                  <TableCell className="font-medium">
                    {formatPricingDays(rule.days)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {rule.startTime}-{rule.endTime}
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">
                    {formatCurrency(rule.pricePerSession)}
                  </TableCell>
                  <TableCell>
                    <EntityStatusBadge isActive={rule.isActive} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Tindakan tarif ${fieldType.name}, ${formatPricingDays(rule.days)}, ${rule.startTime}-${rule.endTime}`}
                        >
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem onSelect={() => onEditRule(rule)}>
                            <Pencil />
                            Edit tarif
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant={rule.isActive ? "destructive" : "default"}
                            onSelect={() => onChangeStatus(rule)}
                          >
                            <StatusIcon />
                            {rule.isActive
                              ? "Nonaktifkan tarif"
                              : "Aktifkan tarif"}
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
