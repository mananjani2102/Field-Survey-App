import { useCallback } from "react";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function useSurveyValidation() {
  const validate = useCallback((draft) => {
    const errors = {};

    if (!draft?.siteName || !String(draft.siteName).trim()) {
      errors.siteName = "Site name is required";
    }

    if (!draft?.clientName || !String(draft.clientName).trim()) {
      errors.clientName = "Client name is required";
    }

    if (!draft?.description || !String(draft.description).trim()) {
      errors.description = "Description is required";
    }

    if (!draft?.date || !String(draft.date).trim()) {
      errors.date = "Date is required";
    } else if (!DATE_REGEX.test(String(draft.date).trim())) {
      errors.date = "Invalid date format (use YYYY-MM-DD)";
    }

    const errorKeys = Object.keys(errors);
    const firstErrorField = errorKeys.length > 0 ? errorKeys[0] : null;

    return {
      isValid: errorKeys.length === 0,
      errors,
      firstErrorField,
    };
  }, []);

  return { validate };
}
