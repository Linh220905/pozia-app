// src/context/AppStateContext.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface PoseBoard {
  id: string;
  name: string;
  poseIds: string[];
  createdAt: number;
}

export type RingLightColor =
  | "off"
  | "white"
  | "pink"
  | "sunset"
  | "ice"
  | "violet";

export type LookPreset =
  | "original"
  | "clean"
  | "film"
  | "golden"
  | "moody"
  | "noir";

interface PersistedAppState {
  hasCompletedOnboarding: boolean;
  preferredCategories: string[];
  preferredGender: "All" | "women" | "men";
  bookmarkedIds: string[];
  boards: PoseBoard[];
  ringLight: RingLightColor;
  lookPreset: LookPreset;
  lastCapturedUri: string | null;
}

export interface AppStateContextValue extends PersistedAppState {
  isLoading: boolean;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setPreferredCategories: (categories: string[]) => void;
  setPreferredGender: (gender: "All" | "women" | "men") => void;
  toggleBookmark: (poseId: string) => void;
  isBookmarked: (poseId: string) => boolean;
  createBoard: (name: string) => PoseBoard;
  deleteBoard: (id: string) => void;
  togglePoseInBoard: (boardId: string, poseId: string) => void;
  setRingLight: (color: RingLightColor) => void;
  setLookPreset: (preset: LookPreset) => void;
  setLastCapturedUri: (uri: string | null) => void;
  clearAllData: () => Promise<void>;
}

const STORAGE_KEY = "@pozia/app_state_v1";

const DEFAULT_STATE: PersistedAppState = {
  hasCompletedOnboarding: false,
  preferredCategories: [],
  preferredGender: "All",
  bookmarkedIds: [],
  boards: [],
  ringLight: "off",
  lookPreset: "original",
  lastCapturedUri: null,
};

const AppStateContext = createContext<AppStateContextValue | undefined>(
  undefined
);

function generateBoardId(): string {
  return `board_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedAppState>(DEFAULT_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isHydratedRef = useRef<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateState() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
          setState({
            hasCompletedOnboarding:
              typeof parsed.hasCompletedOnboarding === "boolean"
                ? parsed.hasCompletedOnboarding
                : DEFAULT_STATE.hasCompletedOnboarding,
            preferredCategories: Array.isArray(parsed.preferredCategories)
              ? parsed.preferredCategories
              : DEFAULT_STATE.preferredCategories,
            preferredGender: parsed.preferredGender ?? DEFAULT_STATE.preferredGender,
            bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
              ? parsed.bookmarkedIds
              : DEFAULT_STATE.bookmarkedIds,
            boards: Array.isArray(parsed.boards)
              ? parsed.boards
              : DEFAULT_STATE.boards,
            ringLight: parsed.ringLight ?? DEFAULT_STATE.ringLight,
            lookPreset: parsed.lookPreset ?? DEFAULT_STATE.lookPreset,
            lastCapturedUri:
              typeof parsed.lastCapturedUri === "string"
                ? parsed.lastCapturedUri
                : null,
          });
        }
      } catch (error) {
        console.warn("[Pozia] Failed to hydrate app state:", error);
      } finally {
        if (isMounted) {
          isHydratedRef.current = true;
          setIsLoading(false);
        }
      }
    }

    hydrateState();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((error) => {
      console.warn("[Pozia] Failed to persist app state:", error);
    });
  }, [state]);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: false }));
  }, []);

  const clearAllData = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("[Pozia] Failed to clear app state:", error);
    }
    setState(DEFAULT_STATE);
  }, []);

  const setPreferredCategories = useCallback((categories: string[]) => {
    setState((prev) => ({ ...prev, preferredCategories: categories }));
  }, []);

  const setPreferredGender = useCallback((preferredGender: "All" | "women" | "men") => {
    setState((prev) => ({ ...prev, preferredGender }));
  }, []);

  const toggleBookmark = useCallback((poseId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedIds.includes(poseId);
      const bookmarkedIds = exists
        ? prev.bookmarkedIds.filter((id) => id !== poseId)
        : [poseId, ...prev.bookmarkedIds];
      return { ...prev, bookmarkedIds };
    });
  }, []);

  const isBookmarked = useCallback(
    (poseId: string) => state.bookmarkedIds.includes(poseId),
    [state.bookmarkedIds]
  );

  const createBoard = useCallback((name: string): PoseBoard => {
    const trimmed = name.trim() || "Untitled Board";
    const newBoard: PoseBoard = {
      id: generateBoardId(),
      name: trimmed,
      poseIds: [],
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      boards: [newBoard, ...prev.boards],
    }));
    return newBoard;
  }, []);

  const deleteBoard = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      boards: prev.boards.filter((board) => board.id !== id),
    }));
  }, []);

  const togglePoseInBoard = useCallback((boardId: string, poseId: string) => {
    setState((prev) => ({
      ...prev,
      boards: prev.boards.map((board) => {
        if (board.id !== boardId) return board;
        const exists = board.poseIds.includes(poseId);
        const poseIds = exists
          ? board.poseIds.filter((id) => id !== poseId)
          : [poseId, ...board.poseIds];
        return { ...board, poseIds };
      }),
    }));
  }, []);

  const setRingLight = useCallback((ringLight: RingLightColor) => {
    setState((prev) => ({ ...prev, ringLight }));
  }, []);

  const setLookPreset = useCallback((lookPreset: LookPreset) => {
    setState((prev) => ({ ...prev, lookPreset }));
  }, []);

  const setLastCapturedUri = useCallback((lastCapturedUri: string | null) => {
    setState((prev) => ({ ...prev, lastCapturedUri }));
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      ...state,
      isLoading,
      completeOnboarding,
      resetOnboarding,
      setPreferredCategories,
      setPreferredGender,
      toggleBookmark,
      isBookmarked,
      createBoard,
      deleteBoard,
      togglePoseInBoard,
      setRingLight,
      setLookPreset,
      setLastCapturedUri,
      clearAllData,
    }),
    [
      state,
      isLoading,
      completeOnboarding,
      resetOnboarding,
      setPreferredCategories,
      setPreferredGender,
      toggleBookmark,
      isBookmarked,
      createBoard,
      deleteBoard,
      togglePoseInBoard,
      setRingLight,
      setLookPreset,
      setLastCapturedUri,
      clearAllData,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return context;
}
