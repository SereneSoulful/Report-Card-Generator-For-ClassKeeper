export type RankingMode = "dense" | "competition";

/**
 * 计算排名
 *
 * @param scores  分数数组
 * @param mode    dense: 紧凑并列排名（1,1,2,2,3）
 *                competition: 国际竞赛排名（1,1,3,3,5）
 */
export function computeRankings(
  scores: number[],
  mode: RankingMode = "dense"
): number[] {
  const sorted = [...scores]
    .map((s, i) => ({ score: s, index: i }))
    .sort((a, b) => b.score - a.score);

  const ranks: number[] = new Array(scores.length);
  let currentRank = 1;

  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i].score < sorted[i - 1].score) {
      currentRank = mode === "competition" ? i + 1 : sorted.filter((x) => x.score > sorted[i].score).length + 1;
    }
    ranks[sorted[i].index] = currentRank;
  }

  return ranks;
}
