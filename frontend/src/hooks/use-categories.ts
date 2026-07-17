"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api-client";
import type { Category } from "@/lib/types";

async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(apiUrl("/api/categories"));
  return res.json();
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetchCategories().then((data) => {
      if (!ignore) {
        setCategories(data);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function reload() {
    setCategories(await fetchCategories());
  }

  return { categories, loading, reload };
}
