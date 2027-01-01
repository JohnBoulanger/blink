import useAccount from "../../hooks/useAccount";
import "./style.css";

// the signed-in account's photo, or its initial
export default function Avatar() {
  const { displayName, avatarUrl } = useAccount();
  if (avatarUrl) return <img src={avatarUrl} alt="" className="Avatar" />;
  return (
    <span className="Avatar Avatar-initial" aria-hidden="true">
      {displayName.charAt(0).toUpperCase() || "?"}
    </span>
  );
}
