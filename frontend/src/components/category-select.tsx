"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Category } from "@/lib/types";

export function CategorySelect({
  categories,
  value,
  onChange,
  placeholder = "Selecione a categoria",
  allowAll = false,
}: {
  categories: Category[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowAll?: boolean;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder}>
          {(val: string | null) => {
            if (!val) return placeholder;
            if (val === "all") return "Todas as categorias";
            return categories.find((c) => c.id === val)?.name ?? placeholder;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {allowAll && <SelectItem value="all">Todas as categorias</SelectItem>}
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: category.color ?? "#6b7280" }}
              />
              {category.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
