"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type TaskPreferences = {
  compactView: boolean;
  setCompactView: (value: boolean) => void;
};

export const useTaskPreferences = create<TaskPreferences>()(
  persist(
    (set) => ({
      compactView: false,

      setCompactView: (value) => set({ compactView: value }),
    }),
    {
      name: "taskspace-task-preferences",
      partialize: (state) => ({
        compactView: state.compactView,
      }),
      skipHydration: true,
    },
  ),
);
