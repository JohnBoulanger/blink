import "./style.css";

// three shrinking eye-chart lines above a search with no results, decorative only
export default function EyeChart() {
  return (
    <div className="EyeChart" aria-hidden="true">
      <span className="eyechart-line-1">E</span>
      <span className="eyechart-line-2">F P</span>
      <span className="eyechart-line-3">T O Z</span>
    </div>
  );
}
