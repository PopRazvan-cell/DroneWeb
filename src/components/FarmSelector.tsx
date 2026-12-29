import { Select } from '@mantine/core';
import { i18n } from '@/lib/i18n';

export interface FarmOption {
  value: string;
  label: string;
}

interface FarmSelectorProps {
  farms: readonly FarmOption[];
  value: string | null;
  onChange: (farmId: string) => void;
  disabled?: boolean;
}

export function FarmSelector({ farms, value, onChange, disabled = false }: FarmSelectorProps) {
  return (
    <Select
      aria-label={i18n.layout.farmSelectorLabel}
      placeholder={i18n.layout.farmSelectorPlaceholder}
      data={[...farms]}
      value={value}
      onChange={(nextValue) => {
        if (nextValue) {
          onChange(nextValue);
        }
      }}
      allowDeselect={false}
      searchable={false}
      disabled={disabled}
      w="100%"
      size="sm"
    />
  );
}
