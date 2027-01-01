import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import LoadingSpinner from "../../../components/LoadingSpinner";
import PageHeader from "../../../components/PageHeader";
import ClinicMap from "../../../components/ClinicMap";
import StatusBadge from "../../../components/StatusBadge";
import "./style.css";

interface BusinessProfile {
  id: number;
  business_name: string;
  owner_name: string;
  email: string;
  phone_number: string | null;
  postal_address: string | null;
  location: { lat: number; lon: number } | null;
  avatar: string | null;
  biography: string | null;
  verified: boolean;
  activated: boolean;
  createdAt: string;
}

const memberSince = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export default function BusinessProfile() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const avatarRef = useRef<HTMLInputElement | null>(null);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "";

  useEffect(() => {
    api
      .get("/businesses/me")
      .then((res) => setProfile(res.data))
      .catch((err) =>
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load profile."
            : "Failed to load profile."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  // upload avatar directly from profile page
  async function handleAvatarUpload(file: File) {
    setUploadLoading(true);
    setUploadError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await api.put("/businesses/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile((prev) => (prev ? { ...prev, avatar: res.data.avatar } : prev));
    } catch (err) {
      setUploadError(
        axios.isAxiosError(err) ? err.response?.data?.error || "Upload failed." : "Upload failed."
      );
    } finally {
      setUploadLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (error)
    return (
      <p className="error-message" role="alert">
        {error}
      </p>
    );
  if (!profile) return null;

  // two-letter initials for avatar placeholder
  const initials = profile.business_name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const hasLocation = Boolean(
    profile.location && profile.location.lat !== 0 && profile.location.lon !== 0
  );

  return (
    <div className="BusinessProfile">
      <PageHeader
        title="Clinic profile"
        actions={
          <>
            <Link to={`/businesses/${profile.id}`} className="btn-ghost">
              Public page
            </Link>
            <Link to="/business/profile/edit" className="btn-secondary">
              Edit
            </Link>
          </>
        }
      />

      <div className="split">
        <div className="split-main">
          <section className="record-section" aria-labelledby="bp-about-title">
            <h2 id="bp-about-title">About</h2>
            <p className="record-text">{profile.biography || "No description added."}</p>
          </section>

          <section className="record-section" aria-labelledby="bp-location-title">
            <h2 id="bp-location-title">Address</h2>
            <p>{profile.postal_address || "No address added."}</p>
            {hasLocation && profile.location && (
              <ClinicMap
                pins={[
                  {
                    id: profile.id,
                    lat: profile.location.lat,
                    lon: profile.location.lon,
                    title: profile.business_name,
                    card: {
                      businessId: profile.id,
                      businessName: profile.business_name,
                      lines: [profile.postal_address ?? ""],
                      to: `/businesses/${profile.id}`,
                      linkLabel: "View public page",
                    },
                  },
                ]}
                variant="dot"
                label="Map of your clinic"
                touchPan={false}
                className="bp-map"
              />
            )}
          </section>
        </div>

        <aside className="split-rail" aria-label="Account">
          <div className="split-rail-inner">
            <div className="bp-identity">
              {profile.avatar ? (
                <img src={`${backendUrl}${profile.avatar}`} alt="" className="bp-avatar" />
              ) : (
                <span className="bp-avatar bp-avatar-initials" aria-hidden="true">
                  {initials}
                </span>
              )}
              <div>
                <h2 className="bp-name">{profile.business_name}</h2>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={avatarRef}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAvatarUpload(file);
                  }}
                />
                <button
                  type="button"
                  className="text-link"
                  onClick={() => avatarRef.current?.click()}
                  disabled={uploadLoading}
                >
                  {uploadLoading ? "Uploading…" : "Change photo"}
                </button>
              </div>
            </div>
            {uploadError && (
              <p className="field-error" role="alert">
                {uploadError}
              </p>
            )}

            <div>
              <h3 className="rail-title">Verification</h3>
              {profile.verified ? (
                <StatusBadge tone="success">Verified</StatusBadge>
              ) : (
                <>
                  <StatusBadge tone="pending">Waiting for an admin</StatusBadge>
                  <p className="field-hint">You can post shifts once your clinic is verified.</p>
                </>
              )}
            </div>

            <div>
              <h3 className="rail-title">Contact</h3>
              <p>{profile.owner_name}</p>
              <p className="bp-email">{profile.email}</p>
              <p>{profile.phone_number || "No phone number"}</p>
            </div>

            <div>
              <h3 className="rail-title">On Blink since</h3>
              <p>{memberSince.format(new Date(profile.createdAt))}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
