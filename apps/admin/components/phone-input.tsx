"use client";

import * as React from "react";
import { Input } from "@repo/ui/components/input";
import PhoneNumberInput from "react-phone-number-input/input";

interface PhoneInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "defaultValue" | "onChange" | "value"
> {
  value?: string;
  onChange?: (value: string) => void;
  debounceMs?: number;
}

function PhoneInput({
  value,
  onChange,
  onBlur,
  debounceMs = 100,
  ...props
}: PhoneInputProps) {
  const onChangeRef = React.useRef(onChange);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const pendingRef = React.useRef<string>("");
  const hasPendingRef = React.useRef(false);

  React.useEffect(() => {
    onChangeRef.current = onChange;
  });

  React.useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const flush = React.useCallback(() => {
    clearTimeout(timerRef.current);
    if (!hasPendingRef.current) return;
    hasPendingRef.current = false;
    onChangeRef.current?.(pendingRef.current);
  }, []);

  const handleChange = React.useCallback(
    (next: string | undefined) => {
      pendingRef.current = next ?? "";
      hasPendingRef.current = true;
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, debounceMs);
    },
    [flush, debounceMs],
  );

  return (
    <PhoneNumberInput
      {...props}
      country="ID"
      inputComponent={Input}
      value={value || undefined}
      onChange={handleChange}
      onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
        flush();
        onBlur?.(event);
      }}
    />
  );
}

export { PhoneInput };
