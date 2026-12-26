// Static page explaining every recommendation rule in plain English.
export default function HowWeDecidePage() {
  return (
    <div>
      <section className="card">
        <h1>How We Decide</h1>
        <p className="muted">
          CloudWise uses simple, transparent rules to recommend a deployment model and a service model.
        </p>
      </section>

      <section className="card">
        <h2>1. Deployment Model Rules</h2>
        <ul className="rule-list">
          <li>
            If <strong>data must stay on campus</strong>: recommend <strong>Private Cloud</strong> — or{' '}
            <strong>Hybrid Cloud</strong> if peak traffic is more than <strong>3x the average</strong>.
          </li>
          <li>
            Otherwise, if the system is <strong>shared by similar organisations</strong>: recommend{' '}
            <strong>Community Cloud</strong>.
          </li>
          <li>
            Otherwise: recommend <strong>Public Cloud</strong>.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>2. Service Model Rules</h2>
        <ul className="rule-list">
          <li>
            If you need <strong>OS-level control</strong> or <strong>data must stay on campus</strong>:
            recommend <strong>IaaS</strong> (Infrastructure as a Service).
          </li>
          <li>
            Otherwise, if you have <strong>20 users or fewer</strong>: recommend{' '}
            <strong>SaaS</strong> (Software as a Service).
          </li>
          <li>
            Otherwise: recommend <strong>PaaS</strong> (Platform as a Service).
          </li>
        </ul>
      </section>
    </div>
  );
}
