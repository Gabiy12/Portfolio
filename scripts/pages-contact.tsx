export function Contact({services}: {services: string[]}) {
  return <section id="contact" className="tint">
    <div className="wrap section" id="proposal">
      <h2>Discuss a project.</h2>
      <p>Visit 2YCHO TECH to get in touch about {services[0]?.toLowerCase() || "software development"} or a custom business system.</p>
      <a className="button primary" style={{marginTop:16}} href="https://2yco.tech/">Contact 2YCHO TECH</a>
    </div>
  </section>;
}
