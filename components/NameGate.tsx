"use client";

import { useId } from "react";
import { useI18n } from "@/components/I18nProvider";
import { MAX_NAME_LENGTH } from "@/lib/photos";

type NameGateProps = {
  value: string;
  onChange: (nextValue: string) => void;
};

export default function NameGate({ value, onChange }: NameGateProps) {
  const { t } = useI18n();
  const inputId = useId();

  return (
    <div className="w-full max-w-2xl px-1 text-left">
      <label htmlFor={inputId} className="sr-only">
        {t("nameGate.label")}
      </label>
      <div className="rounded-[24px] border border-[#d7c7b0] bg-white/82 px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-sm transition focus-within:border-[#8b6e52] focus-within:bg-white">
        <input
          id={inputId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="name"
          className="w-full bg-transparent text-center text-base text-[#332613] outline-none placeholder:text-[#9d8b73]"
          placeholder={t("nameGate.placeholder")}
        />
      </div>
    </div>
  );
}
