'use client';

import { useState } from 'react';
import { TRAFFIC_TEMPLATES } from '../lib/templates';

// Workload input form with template buttons and clear validation.
export default function WorkloadForm({ onSubmit, loading }) {
  const [users, setUsers] = useState(String(TRAFFIC_TEMPLATES.foodDelivery.users));
  const [storageGb, setStorageGb] = useState(String(TRAFFIC_TEMPLATES.foodDelivery.storageGb));
  const [dataOutGb, setDataOutGb] = useState(String(TRAFFIC_TEMPLATES.foodDelivery.dataOutGb));
  const [osControl, setOsControl] = useState('no');
  const [dataOnCampus, setDataOnCampus] = useState('no');
  const [sharedBySimilarOrgs, setSharedBySimilarOrgs] = useState('no');
  const [hourlyRps, setHourlyRps] = useState(
    TRAFFIC_TEMPLATES.foodDelivery.hourlyRps.map((v) => String(v))
  );
  const [errors, setErrors] = useState({});

  // Fill the entire form from a preset template.
  function applyTemplate(template) {
    setUsers(String(template.users));
    setStorageGb(String(template.storageGb));
    setDataOutGb(String(template.dataOutGb));
    setOsControl(template.osControl ? 'yes' : 'no');
    setDataOnCampus(template.dataOnCampus ? 'yes' : 'no');
    setSharedBySimilarOrgs(template.sharedBySimilarOrgs ? 'yes' : 'no');
    setHourlyRps(template.hourlyRps.map((v) => String(v)));
    setErrors({});
  }

  function updateHour(index, value) {
    const next = [...hourlyRps];
    next[index] = value;
    setHourlyRps(next);
  }

  // Validate all fields for empty, missing, or negative numbers.
  function validate() {
    const nextErrors = {};

    const checkNumber = (key, raw, label, allowZero = true) => {
      if (raw === '' || raw === null || raw === undefined) {
        nextErrors[key] = `${label} is required.`;
        return;
      }
      const num = Number(raw);
      if (Number.isNaN(num)) {
        nextErrors[key] = `${label} must be a number.`;
      } else if (num < 0) {
        nextErrors[key] = `${label} cannot be negative.`;
      } else if (!allowZero && num === 0) {
        nextErrors[key] = `${label} must be greater than 0.`;
      }
    };

    checkNumber('users', users, 'Users', false);
    checkNumber('storageGb', storageGb, 'Storage (GB)', true);
    checkNumber('dataOutGb', dataOutGb, 'Data-out (GB)', true);

    const invalidHours = [];
    hourlyRps.forEach((raw, idx) => {
      if (raw === '' || raw === null || Number.isNaN(Number(raw)) || Number(raw) < 0) {
        invalidHours.push(`${String(idx).padStart(2, '0')}:00`);
      }
    });
    if (invalidHours.length > 0) {
      nextErrors.hourlyRps = `Please enter 0 or a positive number for hour(s): ${invalidHours.join(', ')}.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      users: Number(users),
      storageGb: Number(storageGb),
      dataOutGb: Number(dataOutGb),
      osControl: osControl === 'yes',
      dataOnCampus: dataOnCampus === 'yes',
      sharedBySimilarOrgs: sharedBySimilarOrgs === 'yes',
      hourlyRps: hourlyRps.map((v) => Number(v)),
    });
  }

  return (
    <form className="card no-print" onSubmit={handleSubmit} noValidate>
      <div className="card-header">
        <div>
          <h1>Workload Input</h1>
          <p className="muted">Enter your expected traffic and requirements, or pick a template.</p>
        </div>
        <div className="btn-row" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="btn"
            onClick={() => applyTemplate(TRAFFIC_TEMPLATES.collegeErp)}
          >
            College ERP Template
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => applyTemplate(TRAFFIC_TEMPLATES.foodDelivery)}
          >
            Food Delivery Template
          </button>
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="users">Users</label>
          <input
            id="users"
            type="number"
            min="1"
            value={users}
            onChange={(e) => setUsers(e.target.value)}
          />
          {errors.users && <span className="error-text">{errors.users}</span>}
        </div>

        <div className="field">
          <label htmlFor="storageGb">Storage (GB)</label>
          <input
            id="storageGb"
            type="number"
            min="0"
            value={storageGb}
            onChange={(e) => setStorageGb(e.target.value)}
          />
          {errors.storageGb && <span className="error-text">{errors.storageGb}</span>}
        </div>

        <div className="field">
          <label htmlFor="dataOutGb">Data-out (GB / month)</label>
          <input
            id="dataOutGb"
            type="number"
            min="0"
            value={dataOutGb}
            onChange={(e) => setDataOutGb(e.target.value)}
          />
          {errors.dataOutGb && <span className="error-text">{errors.dataOutGb}</span>}
        </div>

        <div className="field">
          <label htmlFor="osControl">OS-level control needed?</label>
          <select id="osControl" value={osControl} onChange={(e) => setOsControl(e.target.value)}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="dataOnCampus">Data must stay on campus?</label>
          <select
            id="dataOnCampus"
            value={dataOnCampus}
            onChange={(e) => setDataOnCampus(e.target.value)}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="sharedBySimilarOrgs">Shared by similar organisations?</label>
          <select
            id="sharedBySimilarOrgs"
            value={sharedBySimilarOrgs}
            onChange={(e) => setSharedBySimilarOrgs(e.target.value)}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>
          24 Hourly Traffic Values (requests/second)
        </label>
        <div className="hourly-grid">
          {hourlyRps.map((val, hour) => (
            <div className="hourly-cell" key={hour}>
              <label htmlFor={`hour-${hour}`}>{String(hour).padStart(2, '0')}:00</label>
              <input
                id={`hour-${hour}`}
                type="number"
                min="0"
                value={val}
                onChange={(e) => updateHour(hour, e.target.value)}
              />
            </div>
          ))}
        </div>
        {errors.hourlyRps && <div className="error-box">{errors.hourlyRps}</div>}
      </div>

      <div className="btn-row">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Generating Estimate...' : 'Estimate Cloud Plan'}
        </button>
      </div>
    </form>
  );
}
