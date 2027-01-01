import "./style.css";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  // accessible name, e.g. "Search users"
  label: string;
  placeholder?: string;
}

// a search field with a leading icon
export default function SearchField({ value, onChange, label, placeholder }: SearchFieldProps) {
  return (
    <label className="search-field">
      <span className="visually-hidden">{label}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
        <path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
    </label>
  );
}
