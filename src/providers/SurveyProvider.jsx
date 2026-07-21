import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { getItem, setItem } from "@/services/storage";
import { generateId } from "@/utils/id";
import { getTodayISO } from "@/utils/date";
import { useNotifications } from "./NotificationProvider";

const SURVEYS_KEY = "@surveys";

function createEmptyDraft() {
  return {
    id: generateId(),
    siteName: "",
    clientName: "",
    description: "",
    priority: "Medium",
    date: getTodayISO(),
    photoUri: null,
    photoCapturedAt: null,
    location: null,
    contact: null,
    notes: "",
    status: "Draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

const SurveyContext = createContext(null);

export function useSurveys() {
  const ctx = useContext(SurveyContext);
  if (!ctx) {
    throw new Error("useSurveys must be used within a SurveyProvider");
  }
  return ctx;
}

export function SurveyProvider({ children }) {
  const [surveys, setSurveys] = useState([]);
  const [draft, setDraft] = useState(createEmptyDraft);
  const [isHydrated, setIsHydrated] = useState(false);
  const { addNotification } = useNotifications();

  useEffect(() => {
    async function hydrate() {
      const stored = await getItem(SURVEYS_KEY);
      if (stored && Array.isArray(stored)) {
        setSurveys(stored);
      } else {
        setSurveys([]);
        await setItem(SURVEYS_KEY, []);
      }
      setIsHydrated(true);
    }
    hydrate();
  }, []);

  const persist = useCallback(async (next) => {
    await setItem(SURVEYS_KEY, next);
  }, []);

  const updateDraft = useCallback((updates) => {
    setDraft((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(createEmptyDraft());
  }, []);

  const submitDraft = useCallback(async () => {
    const submitted = {
      ...draft,
      status: "Submitted",
      updatedAt: new Date().toISOString(),
    };
    const next = [submitted, ...surveys];
    setSurveys(next);
    await persist(next);

    addNotification({
      title: "Survey Submitted",
      message: `Inspection for "${draft.siteName || "Site Survey"}" has been submitted successfully.`,
      type: "survey",
    });

    setDraft(createEmptyDraft());
  }, [draft, surveys, persist, addNotification]);

  const updateSurvey = useCallback(
    async (id, updates) => {
      const next = surveys.map((s) =>
        s.id === id
          ? { ...s, ...updates, updatedAt: new Date().toISOString() }
          : s,
      );
      setSurveys(next);
      await persist(next);
    },
    [surveys, persist],
  );

  const deleteSurvey = useCallback(
    async (id) => {
      const target = surveys.find((s) => s.id === id);
      const next = surveys.filter((s) => s.id !== id);
      setSurveys(next);
      await persist(next);

      addNotification({
        title: "Survey Removed",
        message: target
          ? `Survey "${target.siteName}" was deleted.`
          : "Survey record has been removed.",
        type: "survey",
      });
    },
    [surveys, persist, addNotification],
  );

  const getSurveyById = useCallback(
    (id) => surveys.find((s) => s.id === id),
    [surveys],
  );

  const clearAllSurveys = useCallback(async () => {
    setSurveys([]);
    await persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({
      surveys,
      draft,
      isHydrated,
      updateDraft,
      resetDraft,
      submitDraft,
      updateSurvey,
      deleteSurvey,
      getSurveyById,
      clearAllSurveys,
    }),
    [
      surveys,
      draft,
      isHydrated,
      updateDraft,
      resetDraft,
      submitDraft,
      updateSurvey,
      deleteSurvey,
      getSurveyById,
      clearAllSurveys,
    ],
  );

  return (
    <SurveyContext.Provider value={value}>{children}</SurveyContext.Provider>
  );
}
