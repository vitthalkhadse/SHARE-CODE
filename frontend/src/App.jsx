import { useEffect, useState } from "react";

const LABEL = { passed: "passed", running: "running", queued: "queued" };

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [state, setState] = useState({ kind: "idle", text: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function send(e) {
    e.preventDefault();
    setState({ kind: "busy", text: "Sending..." });
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not send the message.");
      setForm({ name: "", email: "", message: "" });
      setState({ kind: "ok", text: "Message sent. I will reply by email." });
    } catch (err) {
      setState({ kind: "err", text: err.message });
    }
  }

  return (
    <form onSubmit={send} className="contact">
      <label>Name<input value={form.name} onChange={set("name")} required /></label>
      <label>Email<input type="email" value={form.email} onChange={set("email")} required /></label>
      <label>Message<textarea rows="5" value={form.message} onChange={set("message")} required /></label>
      <button disabled={state.kind === "busy"}>Send message</button>
      <p role="status" className={state.kind}>{state.text}</p>
    </form>
  );
}

export default function App() {
  const [p, setP] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then(setP).catch(() => setError(true));
  }, []);

  if (error) return <main className="wrap"><p>Could not load the profile. Start the backend and refresh.</p></main>;
  if (!p) return <main className="wrap"><p>Loading...</p></main>;

  const links = Object.entries(p.links).filter(([, v]) => v);
  const href = (k, v) => (k === "email" ? `mailto:${v}` : v);

  return (
    <>
      <header className="top wrap">
        <strong>{p.name}</strong>
        <nav>
          <a href="#projects">Projects</a><a href="#skills">Skills</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero wrap">
          <h1>{p.name}</h1>
          <p className="role">{p.role}</p>
          <p className="lead">{p.tagline}</p>
          <ol className="pipeline" aria-label="My learning pipeline">
            {p.pipeline.map((s) => (
              <li key={s.stage} className={s.status}>
                <span className="dot" aria-hidden="true" />
                <span className="stage">{s.stage}</span>
                <span className="state">{LABEL[s.status]}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap about">
          <h2>About</h2>
          <p>{p.about}</p>
          <p className="muted">{p.location}</p>
        </section>

        <section id="projects" className="wrap">
          <h2>Projects</h2>
          <div className="projects">
            {p.projects.map((x) => (
              <article key={x.name}>
                <h3>{x.name}</h3>
                <p>{x.summary}</p>
                <ul className="chips">{x.stack.map((t) => <li key={t}>{t}</li>)}</ul>
                {x.repo && <a href={x.repo} target="_blank" rel="noreferrer">View repository</a>}
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="wrap">
          <h2>Skills</h2>
          <dl className="skills">
            {Object.entries(p.skills).map(([g, items]) => (
              <div key={g}><dt>{g}</dt><dd>{items.join(", ")}</dd></div>
            ))}
          </dl>
        </section>

        <section id="contact" className="wrap">
          <h2>Contact</h2>
          <div className="contact-grid">
            <Contact />
            <ul className="links">
              {links.map(([k, v]) => <li key={k}><a href={href(k, v)} target="_blank" rel="noreferrer">{k === "x" ? "X" : k[0].toUpperCase() + k.slice(1)}</a></li>)}
            </ul>
          </div>
        </section>
      </main>
      <footer className="wrap muted">Built with React, Express and Docker.</footer>
    </>
  );
}
