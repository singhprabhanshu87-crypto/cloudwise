'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// Shows instances needed each hour vs active instances vs fixed peak provisioning.
export default function ScalingChart({ data }) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={2} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Line
            type="stepAfter"
            dataKey="needed"
            name="Needed Instances"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 2 }}
          />
          <Line
            type="stepAfter"
            dataKey="active"
            name="Active (1-hr delay)"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="fixedPeak"
            name="Fixed Peak"
            stroke="#dc2626"
            strokeDasharray="6 4"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
