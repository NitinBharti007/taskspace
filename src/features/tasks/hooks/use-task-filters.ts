"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseTaskFilter, type TaskFilter } from "../models/task-board";

export function useTaskFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const status = parseTaskFilter(searchParams.get("status"));
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    if (searchInput.trim() === search) return;
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (searchInput.trim()) params.set("search", searchInput.trim());
      else params.delete("search");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }, 350);
    return () => clearTimeout(timeout);
  }, [searchInput, search, pathname, router]);

  function changeStatusFilter(value: TaskFilter) {
    const params = new URLSearchParams(window.location.search);
    if (value === "all") params.delete("status");
    else params.set("status", value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return { search, status, searchInput, setSearchInput, changeStatusFilter };
}
