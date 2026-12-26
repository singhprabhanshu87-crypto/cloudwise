'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getScenario } from '../../../lib/api';
import ResultsView from '../../../components/ResultsView';

// Displays a single saved scenario with its shareable URL.
export default function ScenarioPage() {
  const params = useParams();
  const id = params?.id;
  const [scenario, setScenario] = useState(undefined);
  const [error, setError] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    setShareUrl(window.location.href);
    async function load() {
      try {
        const data = await getScenario(id);
        setScenario(data);
      } catch (err) {
        setError(err.message || 'Could not load scenario.');
        setScenario(null);
      }
    }
    if (id) load();
  }, [id]);

  if (scenario === undefined) {
    return (
      <section className="card">
        <p className="muted">Loading scenario...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card">
        <h1>Could Not Load Scenario</h1>
        <div className="error-box" style={{ marginBottom: 12 }}>{error}</div>
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
      </section>
    );
  }

  if (!scenario) {
    return (
      <section className="card">
        <h1>Scenario Not Found</h1>
        <p className="muted" style={{ marginBottom: 12 }}>
          No saved scenario exists with that ID.
        </p>
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
      </section>
    );
  }

  return (
    <div>
      <section className="card no-print">
        <div className="card-header">
          <div>
            <h1>{scenario.name}</h1>
            <p className="muted">Created: {scenario.createdAt}</p>
          </div>
          <Link href="/" className="btn">
            New Estimate
          </Link>
        </div>
        <div className="field">
          <label htmlFor="shareUrl">Shareable URL</label>
          <input id="shareUrl" type="text" value={shareUrl} readOnly />
        </div>
      </section>

      <ResultsView
        result={scenario.result}
        title={scenario.name}
        showActions={true}
      />
    </div>
  );
}
