/**
 * Calculates a controversy score from 0-100 based on standard deviation or variance of votes.
 * High uniform distribution (e.g., 50/50 or 33/33/33) -> Highly controversial
 * Skewed distribution (e.g., 90/10) -> Low controversy
 */
export function calculateControversy(votesArray: number[]): number {
  if (votesArray.length < 2) return 0;
  
  const totalVotes = votesArray.reduce((acc, v) => acc + v, 0);
  if (totalVotes === 0) return 0;

  const percentages = votesArray.map(v => v / totalVotes);
  const expected = 1 / votesArray.length;
  
  let variance = 0;
  for (const p of percentages) {
    variance += Math.pow(p - expected, 2);
  }
  
  const n = votesArray.length;
  const maxVariance = Math.pow(1 - 1/n, 2) + (n - 1) * Math.pow(1/n, 2);
  
  const normalizedVariance = variance / maxVariance;
  const controversy = (1 - normalizedVariance) * 100;
  
  return Math.round(controversy);
}
