import React from "react";
import { Input } from "@/components/Input";

export function DatePickerField({ value, onChange, error }) {
  return (
    <Input
      label="Date"
      value={value}
      onChangeText={onChange}
      placeholder="YYYY-MM-DD"
      keyboardType="numbers-and-punctuation"
      error={error}
      helperText="Format: YYYY-MM-DD"
      autoCorrect={false}
    />
  );
}
