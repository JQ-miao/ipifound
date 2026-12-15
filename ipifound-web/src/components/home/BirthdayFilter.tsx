"use client";

import { FindInventoryButton } from "@/components/home/FindInventoryButton";
import {
  SearchLoadingOverlay,
  type SearchLoadingTarget,
} from "@/components/home/SearchLoadingOverlay";
import { asset, link } from "@/lib/asset";
import { useCallback, useState } from "react";
import { getLuckyNumber } from "@/lib/date-personality";
import { useRouter } from "next/navigation";
import { playSound } from "@/lib/sound-engine";

export function BirthdayFilter() {
  const router = useRouter();
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [loadingTarget, setLoadingTarget] = useState<SearchLoadingTarget | null>(null);

  const handleComplete = useCallback(() => {
    if (loadingTarget?.mode !== "birthday") return;
    router.push(`/inventory/?number=${loadingTarget.luckyNumber}`);
  }, [router, loadingTarget]);

  return (
    <div id="birthday" className="relative h-[292px] w-[1000px]">
      <img
        loading="lazy"
        decoding="async"
        src={asset("/figma/card-birthday.svg")}
        alt=""
        width={1018.19}
        height={310.225}
        className="pointer-events-none absolute max-w-none"
        style={{ left: -9.1, top: -5.081 }}
      />

      <div className="absolute top-10 left-11">
        <h3 className="text-[30px] leading-none font-bold whitespace-nowrap text-ink">
          通过好日子来匹配你的品牌方案
        </h3>
        <p className="mt-4 text-[18px] leading-none whitespace-nowrap text-ink">
          日期可以是你的生日/公司破壳日/当然也可以是要你管！我就喜欢！的日子等等
        </p>

        <form action={link("/inventory/")} className="mt-6 w-[598px]" onInvalid={() => playSound("error")} onSubmit={(event) => {
          event.preventDefault();
          if (loadingTarget) return;
          const luckyNumber = getLuckyNumber(year, month, day);
          if (luckyNumber === null) {
            playSound("error");
            const field = event.currentTarget.elements.namedItem("day") as HTMLInputElement;
            field.setCustomValidity("请填写有效的日期，例如 2026 年 11 月 16 日");
            field.reportValidity();
          } else {
            router.prefetch(`/inventory/?number=${luckyNumber}`);
            setLoadingTarget({
              mode: "birthday",
              year,
              month,
              day,
              luckyNumber,
            });
          }
        }} onInput={(event) => {
          const form = event.currentTarget;
          (form.elements.namedItem("day") as HTMLInputElement).setCustomValidity("");
        }}>
          <div className="flex items-center gap-2">
            <DateField
              name="year"
              value={year}
              onChange={setYear}
              label="年"
              placeholder="2026"
              maxLength={4}
              required
              minLength={4}
            />
            <DateField
              name="month"
              value={month}
              onChange={setMonth}
              label="月"
              placeholder="12"
              maxLength={2}
              required
              minLength={1}
            />
            <DateField
              name="day"
              value={day}
              onChange={setDay}
              label="日"
              placeholder="12"
              maxLength={2}
              required
              minLength={1}
            />
          </div>

          <FindInventoryButton className="mt-9" soundClick="none" />
        </form>
      </div>

      <img
        loading="lazy"
        decoding="async"
        src={asset("/figma/birthday-mascot.png")}
        alt=""
        width={236.162}
        height={144.809}
        className="pointer-events-none absolute max-w-none"
        style={{ left: 693.765, top: 81.665, width: 236.162, height: 144.809 }}
      />
      {loadingTarget ? (
        <SearchLoadingOverlay target={loadingTarget} onComplete={handleComplete} />
      ) : null}
    </div>
  );
}

function DateField({
  name,
  value,
  onChange,
  label,
  placeholder,
  maxLength,
  required,
  minLength,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  maxLength: number;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="flex h-12 w-[194px] items-center">
      <input
        name={name}
        value={value}
        data-sound-click="hover"
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, "").slice(0, maxLength);
          if (next !== value) {
            const lastDigit = next.length > 0 ? Number(next[next.length - 1]) : 0;
            playSound("inputTick", { index: lastDigit });
          }
          onChange(next);
        }}
        inputMode="numeric"
        aria-label={label}
        autoComplete="off"
        maxLength={maxLength}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        className="font-hand h-full w-[156px] rounded-lg border-2 border-line bg-white pr-4 pl-2 text-right text-[18px] text-ink caret-[#3388c9] outline-none placeholder:text-ink/30 focus:border-radio [&:not(:focus):not(:placeholder-shown)]:border-[#c7c7c7]"
      />
      <span className="font-hand flex h-full w-[38px] items-center justify-center text-[18px] leading-[0.9]">
        {label}
      </span>
    </label>
  );
}
