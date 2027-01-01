import { useEffect, useState } from "react";
import axios from "axios";
import api from "../../../utils/api";
import PageHeader from "../../../components/PageHeader";
import "./style.css";

// each system setting — endpoint, label, display unit, and multiplier to convert to native api unit
interface SettingConfig {
  key: string;
  endpoint: string;
  field: string;
  label: string;
  description: string;
  unit: "minutes" | "days";
  // multiplier converts the display value to the native unit the backend service expects
  multiplier: number;
  min: number;
}

const SETTINGS: SettingConfig[] = [
  {
    key: "negotiation_window",
    endpoint: "/system/negotiation-window",
    field: "negotiation_window",
    label: "Negotiation window",
    description: "How long the two sides have to agree.",
    unit: "minutes",
    multiplier: 60_000, // minutes → milliseconds (service uses ms arithmetic)
    min: 1,
  },
  {
    key: "reset_cooldown",
    endpoint: "/system/reset-cooldown",
    field: "reset_cooldown",
    label: "Password reset wait",
    description: "The shortest time between two reset requests from one person.",
    unit: "minutes",
    multiplier: 60, // minutes → seconds (service compares elapsed seconds)
    min: 0,
  },
  {
    key: "job_start_window",
    endpoint: "/system/job-start-window",
    field: "job_start_window",
    label: "Booking window",
    description: "How far ahead a shift can be posted.",
    unit: "days",
    multiplier: 1, // days → days (service converts days to ms internally)
    min: 1,
  },
  {
    key: "availability_timeout",
    endpoint: "/system/availability-timeout",
    field: "availability_timeout",
    label: "Stay available for",
    description: "How long someone stays visible to clinics after they were last active.",
    unit: "days",
    multiplier: 86_400, // days → seconds (service compares elapsed seconds)
    min: 1,
  },
];

interface SettingState {
  value: string; // display value (string for input)
  saving: boolean;
  saved: boolean;
  error: string;
}

const DEFAULT_STATE: SettingState = { value: "", saving: false, saved: false, error: "" };

export default function AdminSettings() {
  // each setting has its own independent state
  const [states, setStates] = useState<Record<string, SettingState>>(
    Object.fromEntries(SETTINGS.map((s) => [s.key, { ...DEFAULT_STATE }]))
  );

  // fill each field with the value the server is using now
  useEffect(() => {
    let cancelled = false;
    api
      .get("/system")
      .then((res) => {
        if (cancelled) return;
        setStates((prev) =>
          Object.fromEntries(
            SETTINGS.map((s) => [
              s.key,
              { ...prev[s.key], value: String(res.data[s.field] / s.multiplier) },
            ])
          )
        );
      })
      // the fields can still be filled in by hand
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function updateState(key: string, patch: Partial<SettingState>) {
    setStates((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }

  async function handleSave(cfg: SettingConfig) {
    const raw = parseFloat(states[cfg.key].value);
    if (isNaN(raw) || raw < cfg.min) {
      updateState(cfg.key, { error: `Must be at least ${cfg.min} ${cfg.unit}.` });
      return;
    }
    // convert display unit to the native unit the backend service expects
    const nativeValue = raw * cfg.multiplier;
    updateState(cfg.key, { saving: true, error: "", saved: false });
    try {
      await api.patch(cfg.endpoint, { [cfg.field]: nativeValue });
      updateState(cfg.key, { saving: false, saved: true, value: String(raw) });
      // clear the "saved" note after 2s
      setTimeout(() => updateState(cfg.key, { saved: false }), 2000);
    } catch (err) {
      updateState(cfg.key, {
        saving: false,
        error: axios.isAxiosError(err)
          ? err.response?.data?.error || "Failed to save."
          : "Failed to save.",
      });
    }
  }

  return (
    <div className="AdminSettings">
      <PageHeader title="Settings" />

      <ul className="row-list">
        {SETTINGS.map((cfg) => {
          const s = states[cfg.key];
          const inputId = `as-${cfg.key}`;
          const errorId = `${inputId}-error`;
          return (
            <li key={cfg.key} className="as-row">
              <div>
                <label htmlFor={inputId} className="as-label">
                  {cfg.label}
                </label>
                <p className="as-description" id={`${inputId}-desc`}>
                  {cfg.description}
                </p>
              </div>

              <div className="as-control">
                <div className="as-input-wrap">
                  <input
                    id={inputId}
                    type="number"
                    min={cfg.min}
                    step={1}
                    inputMode="numeric"
                    value={s.value}
                    onChange={(e) =>
                      updateState(cfg.key, { value: e.target.value, error: "", saved: false })
                    }
                    aria-invalid={s.error ? true : undefined}
                    aria-describedby={s.error ? errorId : `${inputId}-desc`}
                    className="as-input"
                  />
                  <span className="as-unit">{cfg.unit}</span>
                </div>
                <button
                  type="button"
                  className="btn-secondary as-save"
                  disabled={s.saving || !s.value}
                  onClick={() => handleSave(cfg)}
                >
                  {s.saving ? "Saving…" : "Save"}
                </button>
                <span className="as-saved" role="status">
                  {s.saved && "Saved"}
                </span>
              </div>

              {s.error && (
                <p className="field-error as-error" id={errorId}>
                  {s.error}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
