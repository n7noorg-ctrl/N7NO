"use client";

import { useLocale } from "@/lib/i18n";
import type { FormField } from "@/lib/types";

/** Stored value of a dropdown option: the Arabic label, or the English one when Arabic is empty. */
export const optionValue = (o: { ar: string; en: string }) => o.ar || o.en;

/** Renders one custom registration field. Used by the public form, the admin form and the form preview. */
export function FieldInput({
  field,
  value,
  onChange,
  invalid = false,
  disabled = false,
}: {
  field: FormField;
  value: string | boolean | undefined;
  onChange: (value: string | boolean) => void;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const { t, tr } = useLocale();
  const id = `field-${field.id}`;

  if (field.type === "checkbox") {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={value === true}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[var(--color-brand)]"
        />
        <span>
          {tr(field.label)}
          {field.required && <span className="text-red-600"> *</span>}
        </span>
      </label>
    );
  }

  const label = (
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
      {tr(field.label)}
      {field.required ? <span className="text-red-600"> *</span> : <span className="font-normal text-muted"> ({t.common.optional})</span>}
    </label>
  );

  if (field.type === "select") {
    return (
      <div>
        {label}
        <select
          id={id}
          className="field"
          value={typeof value === "string" ? value : ""}
          disabled={disabled}
          aria-invalid={invalid}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{t.reg.choose}</option>
          {field.options.map((o) => (
            <option key={optionValue(o)} value={optionValue(o)}>
              {tr(o)}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div>
      {label}
      <input
        id={id}
        className="field"
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        inputMode={field.type === "number" ? "numeric" : undefined}
        value={typeof value === "string" ? value : ""}
        disabled={disabled}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** True when a required field has no usable answer. */
export function isMissing(field: FormField, value: string | boolean | undefined) {
  if (!field.required) return false;
  if (field.type === "checkbox") return value !== true;
  return typeof value !== "string" || value.trim() === "";
}
