import DemoAccounts from "../DemoAccounts";
import "./style.css";

export default function Hero() {
  return (
    <section className="Hero" aria-labelledby="landing-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1 id="landing-title">Clinics and eye care pros, matched in the blink of an eye.</h1>
          <p>
            When an optometry clinic is short a person, it posts the shift here. Someone qualified
            puts their hand up, and the two have 15 minutes to agree.
          </p>
        </div>
        <DemoAccounts />
      </div>
    </section>
  );
}
