import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { getItem, setItem } from "@/services/storage";
import { useNotifications } from "./NotificationProvider";

const PROFILE_KEY = "@profile";

const DEFAULT_PROFILE = {
  name: "",
  rollNumber: "",
  course: "",
  college: "",
};

const ProfileContext = createContext(null);

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return ctx;
}

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [isHydrated, setIsHydrated] = useState(false);
  const { addNotification } = useNotifications();

  useEffect(() => {
    async function hydrate() {
      const stored = await getItem(PROFILE_KEY);
      if (stored) {
        setProfile(stored);
      } else {
        await setItem(PROFILE_KEY, DEFAULT_PROFILE);
      }
      setIsHydrated(true);
    }
    hydrate();
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      const next = { ...profile, ...updates };
      setProfile(next);
      await setItem(PROFILE_KEY, next);

      addNotification({
        title: "Profile Updated",
        message: updates.photoUri
          ? "Your profile picture has been updated."
          : "Your profile details have been saved.",
        type: "profile",
      });
    },
    [profile, addNotification],
  );

  const value = useMemo(
    () => ({ profile, updateProfile, isHydrated }),
    [profile, updateProfile, isHydrated],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}
