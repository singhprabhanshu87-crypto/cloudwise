'use client';

import ScalingChart from './ScalingChart';
import BreakevenChart from './BreakevenChart';

// Reusable results section used on Home, /scenario/[id], and /compare.
export default function ResultsView({
  result,
  title = 'Results',
  onSave,
  showActions = true,
  compact = false,
}) {
  if (!result) return null;

  const { recommendation, costs, hourlyScaling, metrics, breakeven, breakevenMonth } = result;
  const formatInr = (num) => `₹${Number(num).toLocaleString('en-IN')}`;

  return (
    <section>
      {/* Recommendation */}
      <div className="card">
        <div className="card-header">
          <h2>{title}</h2>
        </div>

        <div className="rec-grid">
          <div className="rec-box">
            <div className="rec-label">Recommended Service Model</div>
            <div className="rec-value">{recommendation.serviceModel}</div>
          </div>
          <div className="rec-box">
            <div className="rec-label">Recommended Deployment Model</div>
            <div className="rec-value">{recommendation.deploymentModel}</div>
          </div>
        </div>
        <p className="muted">{recommendation.reason}</p>

        {showActions && (
          <div className="btn-row no-print">
            {onSave && (
              <button type="button" className="btn btn-primary" onClick={onSave}>
                Save scenario
              </button>
            )}
            <button type="button" className="btn" onClick={() => window.print()}>
              Export PDF
            </button>
          </div>
        )}
      </div>

      {/* Monthly Cost Table */}
      <div className="card">
        <h3>Monthly Cost Breakdown (30 days)</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Compute</th>
                <th>Storage</th>
                <th>Transfer</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {costs.map((row) => (
                <tr key={row.model}>
                  <td><strong>{row.model}</strong></td>
                  <td>{formatInr(row.compute)}</td>
                  <td>{formatInr(row.storage)}</td>
                  <td>{formatInr(row.transfer)}</td>
                  <td><strong>{formatInr(row.total)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* KPIs */}
      <div className="card">
        <h3>Scaling Efficiency &amp; SLA Impact</h3>
        <div className="kpi-grid">
          <div className="kpi-box">
            <div className="rec-label">Over-provisioning Waste</div>
            <div className="kpi-value">{metrics.overProvisioningWastePct}%</div>
          </div>
          <div className="kpi-box">
            <div className="rec-label">Money Saved by Scaling</div>
            <div className="kpi-value">{formatInr(metrics.monthlySavingsByScaling)}/mo</div>
          </div>
          <div className="kpi-box">
            <div className="rec-label">SLA Breach Hours (1-hr delay)</div>
            <div className="kpi-value">{metrics.slaBreachHours.length}</div>
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>
              {metrics.slaBreachHours.length > 0
                ? metrics.slaBreachHours.join(', ')
                : 'None'}
            </div>
          </div>
        </div>

        {!compact && <ScalingChart data={hourlyScaling} />}
      </div>

      {/* Break-even Chart */}
      {!compact && (
        <div className="card">
          <h3>Break-Even Analysis (Cloud vs On-Premise)</h3>
          <p className="muted">
            {breakevenMonth
              ? <>On-premise becomes cheaper than cloud around <strong>month {breakevenMonth}</strong>.</>
              : <>On-premise <strong>never</strong> breaks even with the cheapest cloud option (within 120 months).</>}
          </p>
          <BreakevenChart data={breakeven} />
        </div>
      )}
    </section>
  );
}
