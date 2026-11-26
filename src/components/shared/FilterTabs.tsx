"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface Tab {
  label: string;
  value: string;
}

interface FilterTabsProps {
  tabs: Tab[];
  paramKey?: string;
  defaultValue?: string;
}

export function FilterTabs({
  tabs,
  paramKey = "kategori",
  defaultValue = "",
}: FilterTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get(paramKey) ?? defaultValue;

  function handleClick(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === defaultValue || value === "") {
      params.delete(paramKey);
    } else {
      params.set(paramKey, value);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div
      role="tablist"
      className="flex flex-wrap gap-2 rounded-2xl border border-navy-100 bg-white p-1.5 shadow-sm w-fit"
    >
      {tabs.map((tab) => {
        const isActive =
          current === tab.value ||
          (tab.value === defaultValue && current === "");
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => handleClick(tab.value)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer",
              isActive
                ? "bg-navy-900 text-white shadow-sm"
                : "text-navy-700 hover:bg-navy-50",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
