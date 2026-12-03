import type { FieldDef } from '../core/types';

interface Props {
  field: FieldDef;
  value: unknown;
  onChange: (key: string, value: string | number) => void;
}

export function FieldRenderer({ field, value, onChange }: Props) {
  const label = (
    <span className="mb-1.5 block text-sm font-medium text-[#1d3a35]">
      {field.label}
      {field.unit ? <span className="ml-1 text-xs font-normal text-[#93a5a0]">({field.unit})</span> : null}
    </span>
  );

  if (field.type === 'select') {
    return (
      <label className="block">
        {label}
        <select
          className="field-input"
          value={String(value ?? '')}
          onChange={(event) => onChange(field.key, event.target.value)}
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {field.help ? <span className="mt-1 block text-xs text-[#93a5a0]">{field.help}</span> : null}
      </label>
    );
  }

  return (
    <label className="block">
      {label}
      <input
        className="field-input"
        type={field.type}
        value={value === undefined || value === null ? '' : String(value)}
        min={field.min}
        max={field.max}
        step={field.step}
        placeholder={field.placeholder}
        onChange={(event) => {
          const raw = event.target.value;
          if (field.type === 'number') {
            onChange(field.key, raw === '' ? '' : Number(raw));
          } else {
            onChange(field.key, raw);
          }
        }}
      />
      {field.help ? <span className="mt-1 block text-xs text-[#93a5a0]">{field.help}</span> : null}
    </label>
  );
}
