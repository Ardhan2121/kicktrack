"use client";

import { Button } from "@repo/ui/components/button";
import { PRESETS, type Preset } from "../data/reports-preview";

type Props = {
  value: Preset;
  onChange: (preset: Preset) => void;
};

export function ReportPresetFilter({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((p) => (
        <Button
          key={p}
          variant={value === p ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(p)}
        >
          {p}
        </Button>
      ))}
    </div>
  );
}
