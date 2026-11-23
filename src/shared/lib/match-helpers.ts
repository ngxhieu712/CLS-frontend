/**
 * Helper: get round name from string or populated object
 */
export const getRoundName = (round: any): string => {
  if (!round) return 'Unknown';
  return typeof round === 'string' ? round : round.name || 'Unknown';
};
