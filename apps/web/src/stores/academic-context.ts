import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { currentAcademicTerm, isAcademicTerm } from "@/course/academic-term";
import type { AcademicTerm } from "@/course/academic-term";

interface AcademicContextState {
  activeTerm: AcademicTerm;
  actions: {
    activateTerm: (term: AcademicTerm) => void;
  };
}

const STORAGE_NAME = "academic-context-storage";

export function restoreAcademicTerm(
  persistedState: unknown,
  fallback: AcademicTerm = currentAcademicTerm()
): AcademicTerm {
  if (
    persistedState !== null &&
    typeof persistedState === "object" &&
    "activeTerm" in persistedState &&
    isAcademicTerm(persistedState.activeTerm)
  ) {
    return persistedState.activeTerm;
  }

  return fallback;
}

const useAcademicContextStore = create<AcademicContextState>()(
  persist(
    (set) => ({
      actions: {
        activateTerm: (term) => {
          if (isAcademicTerm(term)) {
            set({ activeTerm: term });
          }
        },
      },
      activeTerm: currentAcademicTerm(),
    }),
    {
      migrate: (persistedState: unknown) => ({
        activeTerm: restoreAcademicTerm(persistedState),
      }),
      name: STORAGE_NAME,
      partialize: (state) => ({ activeTerm: state.activeTerm }),
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

export function useActiveAcademicTerm(): AcademicTerm {
  return useAcademicContextStore((state) => state.activeTerm);
}

export function useAcademicTermActions(): AcademicContextState["actions"] {
  return useAcademicContextStore((state) => state.actions);
}

export function useCurrentYear(): number {
  return Number(useAcademicContextStore((state) => state.activeTerm.year));
}

export function useCurrentSemester(): AcademicTerm["semester"] {
  return useAcademicContextStore((state) => state.activeTerm.semester);
}

export function hasSavedAcademicTerm(): boolean {
  return localStorage.getItem(STORAGE_NAME) !== null;
}

export function getAcademicContext(): AcademicContextState {
  return useAcademicContextStore.getState();
}
