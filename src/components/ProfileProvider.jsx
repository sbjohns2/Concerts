"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthProvider";

const ProfileContext = createContext({
  profile: null,
  loading: true,
  error: "",
  refreshProfile: async () => {},
  saveProfile: async () => ({ data: null, error: null }),
  uploadAvatar: async () => ({ url: "", error: null }),
});

const EMPTY_PROFILE = {
  user_id: null,
  display_name: "",
  bio: "",
  favorite_artist: "",
  favorite_artist_image_url: "",
  favorite_concert: "",
  avatar_url: "",
};

export function ProfileProvider({ children }) {
  const { supabase, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = useCallback(async () => {
    if (!supabase || !user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      setError(fetchError.message);
      setProfile({ ...EMPTY_PROFILE, user_id: user.id });
    } else {
      setProfile(data || { ...EMPTY_PROFILE, user_id: user.id });
    }
    setLoading(false);
  }, [supabase, user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const saveProfile = useCallback(
    async (updates) => {
      if (!supabase || !user) {
        return { data: null, error: new Error("Not signed in.") };
      }
      const payload = {
        user_id: user.id,
        display_name: updates.display_name?.trim() || null,
        bio: updates.bio?.trim() || null,
        favorite_artist: updates.favorite_artist?.trim() || null,
        favorite_artist_image_url:
          updates.favorite_artist_image_url?.trim() || null,
        favorite_concert: updates.favorite_concert?.trim() || null,
        avatar_url: updates.avatar_url || null,
      };
      const { data, error: upsertError } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "user_id" })
        .select()
        .single();
      if (!upsertError && data) setProfile(data);
      return { data, error: upsertError };
    },
    [supabase, user]
  );

  const uploadAvatar = useCallback(
    async (file) => {
      if (!supabase || !user || !file) {
        return { url: "", error: new Error("Missing file or session.") };
      }
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      // Storage RLS policies require the path's first folder to equal the user id.
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file.type || "image/png",
        });
      if (uploadError) return { url: "", error: uploadError };

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      return { url: data?.publicUrl || "", error: null };
    },
    [supabase, user]
  );

  const value = useMemo(
    () => ({
      profile,
      loading,
      error,
      refreshProfile: fetchProfile,
      saveProfile,
      uploadAvatar,
    }),
    [profile, loading, error, fetchProfile, saveProfile, uploadAvatar]
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}
