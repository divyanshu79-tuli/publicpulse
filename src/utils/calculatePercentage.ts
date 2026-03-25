export function calculatePercentage(optionVotes: number, totalVotes: number): number {
  if (totalVotes === 0) return 0;
  return Math.round((optionVotes / totalVotes) * 100);
}
