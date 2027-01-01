import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import api from "../../../utils/api";
import { useAuth } from "../../../contexts/AuthContext/AuthContext";
import LoadingSpinner from "../../../components/LoadingSpinner";
import BackLink from "../../../components/BackLink";
import ClinicPhoto from "../../../components/ClinicPhoto";
import ClinicMap from "../../../components/ClinicMap";
import ShiftBoard from "../../../components/ShiftBoard";
import useDemoLogin from "../Landing/useDemoLogin";
import type { PublicShift } from "../Landing/types";
import "./style.css";

interface BusinessData {
  id: number;
  business_name: string;
  email: string;
  phone_number: string;
  postal_address: string;
  location?: { lat: number; lon: number };
  avatar?: string;
  biography?: string;
}

export default function PublicBusinessProfile() {
  const { businessId } = useParams();
  const { isAuthenticated, role } = useAuth();
  const demo = useDemoLogin();
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // upcoming open shifts from the public list, filtered to this clinic
  const [shifts, setShifts] = useState<PublicShift[]>([]);
  const [openingId, setOpeningId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchBusiness() {
      setLoading(true);
      try {
        const response = await api.get(`/businesses/${businessId}`);
        setBusiness(response.data);
      } catch (err) {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.error || "Failed to load business"
            : "Failed to load business"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchBusiness();
  }, [businessId]);

  // the shift list is optional, so a failure leaves the section out
  useEffect(() => {
    let cancelled = false;
    api
      .get("/jobs/public")
      .then((res) => {
        if (cancelled) return;
        const all = res.data.results as PublicShift[];
        setShifts(all.filter((s) => s.business.id === Number(businessId)));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  // opening a shift signs in as the demo professional, as on the landing page
  function openShift(e: React.MouseEvent, id: number) {
    e.preventDefault();
    setOpeningId(id);
    demo.enter("regular", `/jobs/${id}`);
  }

  if (loading) return <LoadingSpinner />;

  if (error || !business) {
    return (
      <div className="PublicBusinessProfile">
        <BackLink to="/businesses">All clinics</BackLink>
        <p className="error-message" role="alert">
          {error || "Business not found"}
        </p>
      </div>
    );
  }

  // build avatar url from backend
  const avatarUrl = business.avatar
    ? `${import.meta.env.VITE_BACKEND_URL ?? ""}${business.avatar}`
    : null;
  const located =
    business.location && business.location.lat !== 0 && business.location.lon !== 0
      ? business.location
      : null;
  const signsInAsDemo = !isAuthenticated || role !== "regular";

  return (
    <div className="PublicBusinessProfile">
      <BackLink to="/businesses">All clinics</BackLink>

      <div className="pbp-layout">
        <div className="pbp-main">
          <header>
            <h1>{business.business_name}</h1>
            <p className="pbp-address">{business.postal_address}</p>
            {business.biography && <p className="pbp-bio">{business.biography}</p>}
          </header>

          {shifts.length > 0 && (
            <section aria-labelledby="pbp-shifts-title">
              <h2 id="pbp-shifts-title">Open shifts</h2>
              {demo.error && (
                <p className="error-message" role="alert">
                  {demo.error}
                </p>
              )}
              <ShiftBoard
                shifts={shifts}
                headingLevel={3}
                showClinic={false}
                onOpen={openShift}
                openingId={demo.pending !== null ? openingId : null}
              />
              {signsInAsDemo && (
                <p className="pbp-note">
                  Opening a shift signs you in as Alice Lin, a sample account.
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="pbp-side" aria-label="Contact and location">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="pbp-photo" />
          ) : (
            <ClinicPhoto
              businessId={business.id}
              businessName={business.business_name}
              className="pbp-photo"
            />
          )}
          <div>
            <p>{business.phone_number}</p>
            <p className="pbp-email">{business.email}</p>
          </div>
          {located && (
            <div>
              <ClinicMap
                pins={[
                  {
                    id: business.id,
                    lat: located.lat,
                    lon: located.lon,
                    title: business.business_name,
                    card: {
                      businessId: business.id,
                      businessName: business.business_name,
                      lines: [business.postal_address],
                      to: `/businesses/${business.id}`,
                      linkLabel: "View clinic",
                    },
                  },
                ]}
                variant="dot"
                label={`Map of ${business.business_name}`}
                touchPan={false}
                className="pbp-map"
              />
              <a
                href={`https://www.google.com/maps?q=${located.lat},${located.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                Get directions
                <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
