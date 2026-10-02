"use client";

import { Input } from "@repo/ui/components/input";
import PhoneNumberInput from "react-phone-number-input/input";

interface PhoneInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "defaultValue" | "onChange" | "value"
> {
  value?: string;
  onChange?: (value: string) => void;
}

function PhoneInput({ value, onChange, ...props }: PhoneInputProps) {
  return (
    <PhoneNumberInput
      country="ID"
      inputComponent={Input}
      value={value}
      onChange={(nextValue) => onChange?.(nextValue ?? "")}
      {...props}
    />
  );
}

export { PhoneInput };
