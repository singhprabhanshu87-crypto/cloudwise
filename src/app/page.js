'use client';

import { useState } from 'react';
import Link from 'next/link';
import WorkloadForm from '../components/WorkloadForm';
import ResultsView from '../components/ResultsView';
import { estimate, saveScenario } from '../lib/api';

// Home page: workload input form followed by the results view below it.
export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [lastInput, setLastInput] = useState(null);
  const [result, setResult] = useState(null);
  const [savedScenario, setSavedScenario] = useState(null);

  async function handleEstimate(workloadInput) {
    setLoading(true);
    setError('');
    setSavedScenario(null);
    try {
      const data = await estimate(workloadInput);
      setLastInput(workloadInput);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not calculate estimate.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result || !lastInput || saving) return;
    const label = window.prompt('Name this scenario:', 'My Cloud Scenario');
    if (label === null) return;

    setSaving(true);
    setError('');
    try {
      const saved = await saveScenario(label.trim() || 'Untitled Scenario', lastInput);
      setSavedScenario(saved);
    } catch (err) {
      setError(err.message || 'Could not save scenario.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <WorkloadForm onSubmit={handleEstimate} loading={loading} />

      {error && (
        <div className="error-box no-print" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      {savedScenario && (
        <div className="success-box no-print" style={{ marginBottom: 18 }}>
          Scenario saved:{' '}
          <Link href={`/scenario/${savedScenario.id}`} style={{ fontWeight: 600 }}>
            /scenario/{savedScenario.id}
          </Link>
        </div>
      )}

      {result && (
        <ResultsView
          result={result}
          title="Recommended Cloud Plan"
          onSave={handleSave}
          showActions={true}
        />
      )}
    </div>
  );
}
