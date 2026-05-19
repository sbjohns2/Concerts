"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/components/ProfileProvider";
import UserAvatar from "@/components/UserAvatar";
import ArtistAutocomplete from "@/components/ArtistAutocomplete";
import MonthlySpendingSection from "./MonthlySpendingSection";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export default function ProfilePage() {
  const { supabase, user } = useAuth();
  const { profile, loading, saveProfile, uploadAvatar } = useProfile();
  const fileInputRef = useRef(null);

  const [concerts, setConcerts] = useState([]);
  const [concertsLoading, setConcertsLoading] = useState(true);

  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    favorite_artist: "",
    favorite_artist_image_url: "",
    favorite_concert: "",
    avatar_url: "",
  });
  const [previewUrl, setPreviewUrl] = useState("");
  const [pickedFile, setPickedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    setConcertsLoading(true);
    supabase
      .from("concerts")
      .select("concert_date, ticket_cost, ticket_fees, parking_cost, food_drink_cost, merchandise_cost, lodging_cost, travel_cost, other_cost")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (!active) return;
        setConcerts(data || []);
        setConcertsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [supabase, user]);

  useEffect(() => {
    if (!profile) return;
    setForm({
      display_name: profile.display_name || "",
      bio: profile.bio || "",
      favorite_artist: profile.favorite_artist || "",
      favorite_artist_image_url: profile.favorite_artist_image_url || "",
      favorite_concert: profile.favorite_concert || "",
      avatar_url: profile.avatar_url || "",
    });
    setPreviewUrl(profile.avatar_url || "");
    setPickedFile(null);
  }, [profile]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleFile = (e) => {
    setError("");
    setSuccess("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please pick a PNG, JPEG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("That image is over 5 MB. Try a smaller one.");
      return;
    }

    setPickedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const removePicked = () => {
    setPickedFile(null);
    setPreviewUrl(form.avatar_url || "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const clearAvatar = () => {
    setPickedFile(null);
    setPreviewUrl("");
    update("avatar_url", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      let nextAvatarUrl = form.avatar_url;
      if (pickedFile) {
        setUploading(true);
        const { url, error: upErr } = await uploadAvatar(pickedFile);
        setUploading(false);
        if (upErr) throw upErr;
        nextAvatarUrl = url;
      }

      const { error: saveErr } = await saveProfile({
        ...form,
        avatar_url: nextAvatarUrl,
      });
      if (saveErr) throw saveErr;

      setPickedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccess("Profile saved.");
    } catch (err) {
      setError(err?.message || "Could not save your profile.");
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-48" />
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <div className="skeleton h-24 w-24 rounded-full" />
            <div className="skeleton h-4 w-1/3 mt-4" />
            <div className="skeleton h-10 w-full mt-2" />
          </div>
        </div>
      </div>
    );
  }

  const displayedName =
    form.display_name || profile?.display_name || user?.email?.split("@")[0] || "You";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold">Your profile</h2>
        <p className="opacity-70">
          Make this page yours — add a photo, your favorite artist, and your
          favorite concert of all time.
        </p>
      </div>

      {success ? (
        <div role="alert" className="alert alert-success">
          <span>{success}</span>
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Header card with avatar */}
        <section className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/30 h-24" />
          <div className="card-body -mt-14 sm:-mt-16">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4">
              <UserAvatar
                name={displayedName}
                email={user?.email}
                imageUrl={previewUrl}
                size="xl"
                className="shadow-lg"
              />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold">{displayedName}</h3>
                <p className="text-sm opacity-70">{user?.email}</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                <label className="btn btn-sm btn-primary cursor-pointer">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  Upload photo
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFile}
                  />
                </label>
                {pickedFile ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={removePicked}
                  >
                    Undo pick
                  </button>
                ) : null}
                {previewUrl ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={clearAvatar}
                  >
                    Remove photo
                  </button>
                ) : null}
              </div>
            </div>
            <p className="text-xs opacity-60 mt-3 text-center sm:text-left">
              PNG, JPG, WebP, or GIF · up to 5 MB. The photo is saved to your
              private spot in Supabase Storage when you click Save.
            </p>
          </div>
        </section>

        {/* Monthly spending breakdown */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="card-title">Your monthly spending</h3>
                <p className="text-sm opacity-70">
                  Each slice is one month with concerts. The middle number is
                  your average across those months.
                </p>
              </div>
              <span className="badge badge-primary badge-outline">Pie chart</span>
            </div>
            <div className="mt-4">
              <MonthlySpendingSection
                concerts={concerts}
                concertsLoading={concertsLoading}
              />
            </div>
          </div>
        </section>

        {/* Basics */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">About you</h3>
            <p className="text-sm opacity-70 -mt-1">Optional, but it makes the dashboard friendlier.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-3">
              <label className="form-control w-full" htmlFor="display_name">
                <div className="label py-1">
                  <span className="label-text font-medium">Display name</span>
                </div>
                <input
                  id="display_name"
                  className="input input-bordered w-full"
                  placeholder="What should we call you?"
                  value={form.display_name}
                  onChange={(e) => update("display_name", e.target.value)}
                  maxLength={60}
                />
              </label>

              <label className="form-control w-full md:row-span-2" htmlFor="bio">
                <div className="label py-1">
                  <span className="label-text font-medium">Short bio</span>
                </div>
                <textarea
                  id="bio"
                  rows={3}
                  className="textarea textarea-bordered w-full"
                  placeholder="Concert lover from… (optional)"
                  value={form.bio}
                  onChange={(e) => update("bio", e.target.value)}
                  maxLength={280}
                />
                <div className="label py-0">
                  <span className="label-text-alt opacity-60">
                    {form.bio.length}/280
                  </span>
                </div>
              </label>
            </div>
          </div>
        </section>

        {/* Favorites */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">Your favorites</h3>
            <p className="text-sm opacity-70 -mt-1">
              The artist you&apos;d see again tomorrow, and the show you&apos;ll
              never stop talking about.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-3">
              <label className="form-control w-full" htmlFor="favorite_artist">
                <div className="label py-1">
                  <span className="label-text font-medium">Favorite artist</span>
                </div>
                <ArtistAutocomplete
                  id="favorite_artist"
                  value={form.favorite_artist}
                  imageUrl={form.favorite_artist_image_url}
                  onChange={({ name, imageUrl }) => {
                    setForm((f) => ({
                      ...f,
                      favorite_artist: name,
                      favorite_artist_image_url: imageUrl || "",
                    }));
                  }}
                  placeholder="Type to search for an artist…"
                />
                <div className="label py-0">
                  <span className="label-text-alt opacity-60">
                    Pick a match to attach a photo, or just type any name.
                  </span>
                </div>
              </label>

              <label className="form-control w-full" htmlFor="favorite_concert">
                <div className="label py-1">
                  <span className="label-text font-medium">Favorite concert</span>
                </div>
                <input
                  id="favorite_concert"
                  className="input input-bordered w-full"
                  placeholder="e.g. Coldplay at Soldier Field, 2017"
                  value={form.favorite_concert}
                  onChange={(e) => update("favorite_concert", e.target.value)}
                  maxLength={120}
                />
                <div className="label py-0">
                  <span className="label-text-alt opacity-60">
                    The one you can&apos;t stop talking about.
                  </span>
                </div>
              </label>
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || uploading}
          >
            {uploading ? (
              <>
                <span className="loading loading-spinner loading-sm" /> Uploading photo
              </>
            ) : saving ? (
              <>
                <span className="loading loading-spinner loading-sm" /> Saving
              </>
            ) : (
              "Save profile"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
