import { useMemo } from "react";
import { useSurveys } from "@/providers/SurveyProvider";
import { isToday } from "@/utils/date";

export function useTodaysSurveyCount() {
  const { surveys } = useSurveys();

  return useMemo(
    () => surveys.filter((s) => isToday(s.date)).length,
    [surveys],
  );
}
