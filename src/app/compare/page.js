'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listScenarios } from '../../lib/api';
import ResultsView from '../../components/ResultsView';

// Lets the user pick two saved scenarios and view them side by side.
export default function ComparePage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const items = await listScenarios();
        setScenarios(items);
        if (items.length > 0) setLeftId(items[0].id);
        if (items.length > 1) setRightId(items[1].id);
      } catch (err) {
        setError(err.message || 'Could not load saved scenarios.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const leftScenario = scenarios.find((s) => s.id === leftId);
  const rightScenario = scenarios.find((s) => s.id === rightId);

  return (
    <div>
      <section className="card">
        <div className="card-header">
          <div>
            <h1>Compare Scenarios</h1>
            <p className="muted">Pick two saved scenarios to compare them side by side.</p>
          </div>
        </div>

        {loading && <p className="muted">Loading saved scenarios...</p>}

        {error && <div className="error-box">{error}</div>}

        {!loading && !error && scenarios.length === 0 && (
          <p className="muted">
            No saved scenarios yet. Go to <Link href="/">Home</Link> to save one.
          </p>
        )}

        {!loading && !error && scenarios.length > 0 && (
          <div className="form-grid">
            <div className="field">
              <label htmlFor="leftScenario">Scenario A</label>
              <select
                id="leftScenario"
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
              >
                {scenarios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="rightScenario">Scenario B</label>
              <select
                id="rightScenario"
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
              >
                {scenarios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </section>

      {!loading && !error && (
        <div className="compare-grid">
          <div>
            {leftScenario && (
              <ResultsView
                result={leftScenario.result}
                title={leftScenario.name}
                showActions={false}
                compact={true}
              />
            )}
          </div>
          <div>
            {rightScenario && (
              <ResultsView
                result={rightScenario.result}
                title={rightScenario.name}
                showActions={false}
                compact={true}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
