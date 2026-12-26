// Preset traffic templates used by the WorkloadForm on the Home page.

export const TRAFFIC_TEMPLATES = {
  collegeErp: {
    name: 'College ERP',
    description: 'Quiet overnight, busy during morning and afternoon classes.',
    users: 800,
    storageGb: 500,
    dataOutGb: 200,
    osControl: true,
    dataOnCampus: true,
    sharedBySimilarOrgs: false,
    hourlyRps: [
      10, 8, 6, 5, 8, 20,
      45, 90, 220, 310, 290, 260,
      180, 240, 270, 210, 140, 95,
      65, 45, 35, 25, 18, 12,
    ],
  },
  foodDelivery: {
    name: 'Food Delivery',
    description: 'Sharp spikes during lunch (12–2 PM) and dinner (7–10 PM).',
    users: 2500,
    storageGb: 300,
    dataOutGb: 600,
    osControl: false,
    dataOnCampus: false,
    sharedBySimilarOrgs: false,
    hourlyRps: [
      30, 20, 15, 10, 12, 20,
      40, 75, 110, 130, 180, 360,
      480, 390, 180, 120, 140, 260,
      450, 560, 520, 340, 150, 60,
    ],
  },
};
