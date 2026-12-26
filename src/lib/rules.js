// Recommendation rules matching the /how-we-decide page exactly.

export function getRecommendation(input) {
  const { users, osControl, dataOnCampus, sharedBySimilarOrgs, hourlyRps } = input;

  const totalRps = hourlyRps.reduce((sum, val) => sum + val, 0);
  const avgRps = totalRps / hourlyRps.length;
  const peakRps = Math.max(...hourlyRps);
  const isSpiky = avgRps > 0 && peakRps > 3 * avgRps;

  // Deployment model rules
  let deploymentModel = 'Public Cloud';
  let deployReason = 'Data does not need to stay on campus and is not shared by similar organisations.';

  if (dataOnCampus) {
    if (isSpiky) {
      deploymentModel = 'Hybrid Cloud';
      deployReason = 'Data must stay on campus and peak traffic is over 3x the average, so Hybrid Cloud handles spikes.';
    } else {
      deploymentModel = 'Private Cloud';
      deployReason = 'Data must stay on campus and traffic spikes are within 3x the average.';
    }
  } else if (sharedBySimilarOrgs) {
    deploymentModel = 'Community Cloud';
    deployReason = 'System is shared by similar organisations with no on-campus requirement.';
  }

  // Service model rules
  let serviceModel = 'PaaS';
  let serviceReason = 'More than 20 users with no OS-level control or on-campus requirement.';

  if (osControl || dataOnCampus) {
    serviceModel = 'IaaS';
    serviceReason = 'OS-level control or on-campus data hosting is required.';
  } else if (users <= 20) {
    serviceModel = 'SaaS';
    serviceReason = '20 users or fewer with no OS-level control or on-campus requirement.';
  }

  return {
    serviceModel,
    deploymentModel,
    reason: `${serviceReason} ${deployReason}`,
  };
}
