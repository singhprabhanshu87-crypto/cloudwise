// All CloudWise validation and cost/scaling calculations live here.
// Values are imported from config.js so there is a single source of truth.

import {
  HOURS_PER_MONTH,
  SCALING,
  COMPUTE_PRICING,
  STORAGE_COST_PER_GB_MONTH,
  DATA_OUT_COST_PER_GB,
} from './config';
import { getRecommendation } from './rules';

// Validate workload input sent to POST /api/estimate or POST /api/scenarios.
export function validateWorkloadInput(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const { users, storageGb, dataOutGb, osControl, dataOnCampus, sharedBySimilarOrgs, hourlyRps } = body;

  if (typeof users !== 'number' || Number.isNaN(users) || users <= 0) {
    return { valid: false, error: 'users must be a number greater than 0.' };
  }
  if (typeof storageGb !== 'number' || Number.isNaN(storageGb) || storageGb < 0) {
    return { valid: false, error: 'storageGb must be 0 or greater.' };
  }
  if (typeof dataOutGb !== 'number' || Number.isNaN(dataOutGb) || dataOutGb < 0) {
    return { valid: false, error: 'dataOutGb must be 0 or greater.' };
  }
  if (!Array.isArray(hourlyRps) || hourlyRps.length !== 24) {
    return { valid: false, error: 'hourlyRps must be an array of 24 numbers.' };
  }
  for (let i = 0; i < 24; i++) {
    const val = hourlyRps[i];
    if (typeof val !== 'number' || Number.isNaN(val) || val < 0) {
      return { valid: false, error: `hourlyRps[${i}] must be 0 or a positive number.` };
    }
  }

  return {
    valid: true,
    value: {
      users,
      storageGb,
      dataOutGb,
      osControl: Boolean(osControl),
      dataOnCampus: Boolean(dataOnCampus),
      sharedBySimilarOrgs: Boolean(sharedBySimilarOrgs),
      hourlyRps,
    },
  };
}

// Compute instances needed each hour: max(1, ceil(rps / (capacity * 0.70))).
function calcNeededPerHour(hourlyRps, capacityRps) {
  const effectiveCapacity = capacityRps * SCALING.targetUtilization;
  return hourlyRps.map((rps) =>
    Math.max(SCALING.minInstances, Math.ceil(rps / effectiveCapacity))
  );
}

// IaaS serving: previous hour's needed; hour 0 uses hour 23.
function calcIaasServing(needed) {
  return needed.map((_, hour) => needed[(hour + 23) % 24]);
}

// PaaS serving: rises by at most 1 instance per hour.
// Simulate 2 days (48 hours) and keep the second day so it starts warmed up.
function calcPaasServing(needed) {
  let current = needed[23];
  const day2 = [];

  for (let step = 0; step < 48; step++) {
    const hour = step % 24;
    const prevNeeded = needed[(hour + 23) % 24];

    if (prevNeeded > current) {
      current = current + 1; // at most +1 per hour
    } else {
      current = prevNeeded;
    }

    if (step >= 24) {
      day2.push(current);
    }
  }
  return day2;
}

// Full breakdown calculation using config.js formulas.
export function calculateEstimate(input) {
  const storageCost = input.storageGb * STORAGE_COST_PER_GB_MONTH;
  const transferCost = input.dataOutGb * DATA_OUT_COST_PER_GB;

  // 1. Evaluate all 3 IaaS VM sizes and pick the lowest monthly cost.
  const iaasSizes = Object.values(COMPUTE_PRICING.iaas).filter(
    (item) => typeof item === 'object' && item.capacityRps
  );

  let bestIaas = null;
  for (const vm of iaasSizes) {
    const needed = calcNeededPerHour(input.hourlyRps, vm.capacityRps);
    const serving = calcIaasServing(needed);
    const dailyServingSum = serving.reduce((sum, val) => sum + val, 0);
    const compute = 30 * dailyServingSum * vm.costPerHour;

    if (!bestIaas || compute < bestIaas.compute) {
      const peakNeeded = Math.max(...needed);
      bestIaas = { vm, needed, serving, compute, peakNeeded };
    }
  }

  const iaasOnDemandTotal = bestIaas.compute + storageCost + transferCost;

  // 2. Reserved IaaS: peak needed * price * (1 - 0.4) * 720
  const reservedFactor = 1 - COMPUTE_PRICING.iaas.reservedDiscount; // 0.6
  const reservedCompute =
    bestIaas.peakNeeded * bestIaas.vm.costPerHour * reservedFactor * HOURS_PER_MONTH;
  const reservedTotal = reservedCompute + storageCost + transferCost;

  // 3. PaaS (with at most +1 instance/hour scale-up)
  const paasNeeded = calcNeededPerHour(input.hourlyRps, COMPUTE_PRICING.paas.capacityRps);
  const paasServing = calcPaasServing(paasNeeded);
  const paasDailySum = paasServing.reduce((sum, val) => sum + val, 0);
  const paasCompute = 30 * paasDailySum * COMPUTE_PRICING.paas.costPerHour;
  const paasTotal = paasCompute + storageCost + transferCost;

  // 4. SaaS: users * 150 (includes storage and transfer)
  const saasCompute = input.users * COMPUTE_PRICING.saas.costPerUserMonth;
  const saasTotal = saasCompute;

  // 5. On-Premise: servers for peak * (240000/36 + 3000), no extra storage/transfer
  const onPremCfg = COMPUTE_PRICING.onPremise;
  const peakRps = Math.max(...input.hourlyRps);
  const onPremServers = Math.max(
    SCALING.minInstances,
    Math.ceil(peakRps / (onPremCfg.capacityRps * SCALING.targetUtilization))
  );
  const monthlyPerServer =
    onPremCfg.hardwareCost / onPremCfg.depreciationMonths + onPremCfg.monthlyOpsCost;
  const onPremCompute = Math.round(onPremServers * monthlyPerServer);
  const onPremTotal = onPremCompute;

  // Scaling chart data (using best IaaS hourly numbers)
  const hourlyScaling = input.hourlyRps.map((rps, hour) => {
    const needed = bestIaas.needed[hour];
    const active = bestIaas.serving[hour];
    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      rps,
      needed,
      active,
      fixedPeak: bestIaas.peakNeeded,
      breach: active < needed,
    };
  });

  // Metrics
  const sumNeeded = bestIaas.needed.reduce((sum, val) => sum + val, 0);
  const fixedDailyInstances = bestIaas.peakNeeded * 24;
  const overProvisioningWastePct = Math.round(
    ((fixedDailyInstances - sumNeeded) / fixedDailyInstances) * 100
  );

  const fixedOnDemandMonthly =
    bestIaas.peakNeeded * HOURS_PER_MONTH * bestIaas.vm.costPerHour;
  const monthlySavingsByScaling = Math.round(fixedOnDemandMonthly - bestIaas.compute);

  const slaBreachHours = hourlyScaling
    .filter((row) => row.breach)
    .map((row) => row.hour);

  // Break-even: first month where servers * (240000 + 3000 * month) < cheapest cloud monthly * month
  const cheapestCloudMonthly = Math.min(
    iaasOnDemandTotal,
    reservedTotal,
    paasTotal,
    saasTotal
  );

  let breakevenMonth = null;
  for (let m = 1; m <= 120; m++) {
    const onPremCum = onPremServers * (onPremCfg.hardwareCost + onPremCfg.monthlyOpsCost * m);
    const cloudCum = cheapestCloudMonthly * m;
    if (onPremCum < cloudCum) {
      breakevenMonth = m;
      break;
    }
  }

  const maxChartMonth = breakevenMonth ? Math.max(36, breakevenMonth + 6) : 36;
  const breakeven = [];
  for (let m = 1; m <= maxChartMonth; m++) {
    if (m === 1 || m % 6 === 0 || m === breakevenMonth || m === maxChartMonth) {
      breakeven.push({
        month: m,
        cloudCumulative: Math.round(cheapestCloudMonthly * m),
        onPremCumulative: Math.round(
          onPremServers * (onPremCfg.hardwareCost + onPremCfg.monthlyOpsCost * m)
        ),
      });
    }
  }

  const recommendation = getRecommendation(input);

  return {
    recommendation,
    selectedIaasSize: bestIaas.vm.label,
    onPremServers,
    costs: [
      {
        model: `On-Demand IaaS (${bestIaas.vm.label})`,
        compute: Math.round(bestIaas.compute),
        storage: Math.round(storageCost),
        transfer: Math.round(transferCost),
        total: Math.round(iaasOnDemandTotal),
      },
      {
        model: `Reserved IaaS (${bestIaas.vm.label})`,
        compute: Math.round(reservedCompute),
        storage: Math.round(storageCost),
        transfer: Math.round(transferCost),
        total: Math.round(reservedTotal),
      },
      {
        model: 'PaaS',
        compute: Math.round(paasCompute),
        storage: Math.round(storageCost),
        transfer: Math.round(transferCost),
        total: Math.round(paasTotal),
      },
      {
        model: 'SaaS',
        compute: Math.round(saasCompute),
        storage: 0,
        transfer: 0,
        total: Math.round(saasTotal),
      },
      {
        model: `On-Premise (${onPremServers} server${onPremServers > 1 ? 's' : ''})`,
        compute: Math.round(onPremCompute),
        storage: 0,
        transfer: 0,
        total: Math.round(onPremTotal),
      },
    ],
    hourlyScaling,
    metrics: {
      overProvisioningWastePct,
      monthlySavingsByScaling,
      slaBreachHours,
      paasSlaBreachHours: paasServing
        .map((s, h) => (s < paasNeeded[h] ? `${String(h).padStart(2, '0')}:00` : null))
        .filter(Boolean),
    },
    breakeven,
    breakevenMonth, // null means "Never"
  };
}
