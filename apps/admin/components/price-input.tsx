"use client";

import {
  InputGroup,
  InputGroupAddon,
} from "@repo/ui/components/input-group";
import { NumericFormat } from "react-number-format";
import { cn } from "@/lib/utils";

interface PriceInputProps {
  value?: number;
  onChange?: (value: number | undefined) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  autoFocus?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  className?: string;
}

export function PriceInput({
  value,
  onChange,
  className,
  ...props
}: PriceInputProps) {
  return (
    <InputGroup className={className}>
      <NumericFormat
        data-slot="input-group-control"
        thousandSeparator="."
        decimalSeparator=","
        decimalScale={0}
        allowNegative={false}
        inputMode="numeric"
        placeholder="0"
        value={value ?? ""}
        onValueChange={(values) => onChange?.(values.floatValue)}
        className={cn(
          "placeholder:text-muted-foreground min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 py-1 text-base shadow-none ring-0 outline-none transition-[color,box-shadow] focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-0 md:text-sm dark:bg-transparent",
        )}
        {...props}
      />
      <InputGroupAddon>Rp</InputGroupAddon>
    </InputGroup>
  );
}
