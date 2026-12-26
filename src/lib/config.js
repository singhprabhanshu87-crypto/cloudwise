// Central place for all CloudWise pricing, capacity, and scaling rules.
// Later, when a real backend is added, these same values can live on the server.

export const HOURS_PER_MONTH = 720; // 30 days * 24 hours

export const SCALING = {
  targetUtilization: 0.7, // 70% target CPU/traffic utilisation
  minInstances: 1,        // Always keep at least 1 instance running
  scaleUpDelayHours: 1,   // Takes 1 hour for a new instance to come online
};

export const COMPUTE_PRICING = {
  iaas: {
    small:  { label: 'Small',  costPerHour: 4,  capacityRps: 100 },
    medium: { label: 'Medium', costPerHour: 8,  capacityRps: 200 },
    large:  { label: 'Large',  costPerHour: 16, capacityRps: 400 },
    reservedDiscount: 0.4, // 40% off for all 720 hours
  },
  paas: {
    costPerHour: 6,
    capacityRps: 150,
  },
  saas: {
    costPerUserMonth: 150,
  },
  onPremise: {
    hardwareCost: 240000,   // Total upfront hardware cost (INR)
    depreciationMonths: 36, // Spread over 36 months
    monthlyOpsCost: 3000,   // Electricity, cooling, maintenance per month
    capacityRps: 400,
  },
};

export const STORAGE_COST_PER_GB_MONTH = 2; // Rs 2 / GB-month
export const DATA_OUT_COST_PER_GB = 5;      // Rs 5 / GB
