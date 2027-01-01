import { useAuth } from "../contexts/AuthContext/AuthContext";

// the signed-in account's name, photo and profile page, whatever its role
export default function useAccount() {
  const { role, user } = useAuth();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "";

  let displayName = "";
  if (user) {
    if (role === "business") displayName = (user.business_name as string) || "";
    else if (role === "admin") displayName = "Admin";
    else displayName = (user.first_name as string) || "";
  }

  return {
    displayName,
    avatarUrl: user?.avatar ? `${backendUrl}${user.avatar}` : "",
    profilePath:
      role === "business" ? "/business/profile" : role === "admin" ? "/admin/users" : "/profile",
  };
}
