import { Link } from "react-router-dom";
import ClinicPhoto from "../../../../components/ClinicPhoto";
import type { ClinicSummary } from "../../../../utils/clinics";
import "./style.css";

interface ClinicDirectoryProps {
  clinics: ClinicSummary[];
  failed: boolean;
}

// every clinic by name, in columns
export default function ClinicDirectory({ clinics, failed }: ClinicDirectoryProps) {
  if (failed) {
    return <p>The clinic list did not load. Refresh the page to try again.</p>;
  }
  return (
    <ul className="ClinicDirectory">
      {clinics.map((clinic) => (
        <li key={clinic.id}>
          <Link to={`/businesses/${clinic.id}`} className="clinic-line">
            <ClinicPhoto
              businessId={clinic.id}
              businessName={clinic.business_name}
              className="clinic-line-photo"
            />
            <span className="clinic-line-text">
              <span className="clinic-line-name">{clinic.business_name}</span>
              <span className="clinic-line-address">{clinic.postal_address}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
