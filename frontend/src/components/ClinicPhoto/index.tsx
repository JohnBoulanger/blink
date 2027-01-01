import { getClinicPhoto } from "../../utils/clinicPhoto";
import "./style.css";

interface ClinicPhotoProps {
  businessId: number;
  // picks the clinic's own photo; the id is the fallback key
  businessName?: string;
  className?: string;
}

export default function ClinicPhoto({
  businessId,
  businessName,
  className = "",
}: ClinicPhotoProps) {
  return (
    <span className={`ClinicPhoto ${className}`}>
      <img src={getClinicPhoto(businessId, businessName)} alt="" loading="lazy" decoding="async" />
    </span>
  );
}
