import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getClinicDirectory, type ClinicSummary } from "../../../utils/clinics";
import Hero from "./Hero";
import OpenShifts from "./OpenShifts";
import NegotiationDemo from "./NegotiationDemo";
import ClinicDirectory from "./ClinicDirectory";
import "./style.css";

export default function Landing() {
  const location = useLocation();
  const [clinics, setClinics] = useState<Map<number, ClinicSummary>>(new Map());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getClinicDirectory()
      .then((directory) => {
        if (!cancelled) setClinics(directory);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // honour section links such as /#how-it-works coming from other pages
  useEffect(() => {
    if (!location.hash) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [location.hash]);

  return (
    <div className="Landing">
      <Hero />

      <OpenShifts clinics={clinics} />

      <section className="landing-how" id="how-it-works" aria-labelledby="how-title">
        <div className="container landing-how-inner">
          <div className="landing-how-copy">
            <h2 id="how-title">How it works</h2>
            <p>
              A clinic posts the role, the hours and a pay range. It can invite people it likes or
              wait for them to apply.
            </p>
            <p>
              Only people with an approved credential for that role can take the shift. An admin
              reads every certificate first.
            </p>
            <p>
              When both sides are interested, either one can start a negotiation. They get a chat
              and 15 minutes. The shift is booked only if both accept.
            </p>
            <p className="landing-how-try">
              Here you are Alice, and the clinic has already accepted. Your move.
            </p>
          </div>
          <NegotiationDemo />
        </div>
      </section>

      <section className="landing-clinics" id="clinics" aria-labelledby="clinics-title">
        <div className="container">
          <div className="landing-clinics-head">
            <h2 id="clinics-title">Clinics on Blink</h2>
            <Link to="/businesses" className="text-link">
              See them on a map
            </Link>
          </div>
          <ClinicDirectory clinics={Array.from(clinics.values())} failed={failed} />
        </div>
      </section>
    </div>
  );
}
