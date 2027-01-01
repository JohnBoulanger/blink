import "./style.css";

const REPO = "https://github.com/JohnBoulanger/blink";

export default function Footer() {
  return (
    <footer className="Footer">
      <div className="container footer-inner">
        <p>
          Built by John Boulanger. The clinics, people, photos and shifts are samples, and they
          reset when the server restarts.
        </p>
        <nav className="footer-links" aria-label="Footer">
          <a
            href={`${REPO}#photo-credits`}
            target="_blank"
            rel="noreferrer"
            className="footer-link"
          >
            Photo credits
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" className="footer-link">
            Source on GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
