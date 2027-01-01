import useDemoLogin, { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../useDemoLogin";
import "./style.css";

// three seeded accounts, one per role, each a single click away
export default function DemoAccounts() {
  const { enter, pending, error } = useDemoLogin();

  return (
    <section className="DemoAccounts" id="demo" aria-labelledby="demo-title">
      <h2 id="demo-title">Look around as</h2>
      <ul>
        {DEMO_ACCOUNTS.map((account) => (
          <li key={account.role}>
            <button
              type="button"
              className="demo-account"
              onClick={() => enter(account.role)}
              disabled={pending !== null}
              aria-busy={pending === account.role}
            >
              <span className="demo-account-who">{account.who}</span>
              <span className="demo-account-what">{account.what}</span>
              {pending === account.role ? (
                <span className="btn-spinner" role="status" aria-label="Signing in" />
              ) : (
                <span className="demo-account-go" aria-hidden="true">
                  Open
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {error ? (
        <p className="demo-accounts-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="demo-accounts-note">
          No sign-up needed. Every sample account uses the password {DEMO_PASSWORD}.
        </p>
      )}
    </section>
  );
}
