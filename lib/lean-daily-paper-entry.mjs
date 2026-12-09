// Validate the Anchor's exact candidate without allocating any cash.
export function matchedLeanCandidate(ballot,packet) {
 const pick=ballot?.bestPick;
 const q=packet.quotes.find(q=>q.tokenId===pick?.tokenId);
 if(!q||q.fundable!==true||pick.quote?.marketId!==q.marketId||pick.quote?.outcome!==q.outcome||
  pick.quote?.question!==q.question||!Array.isArray(pick.sources)||!q.matchedSources?.some(s=>pick.sources.includes(s)))return null;
 const probability=pick.probability;
 if(probability!==null&&!(Number.isFinite(probability)&&probability>0&&probability<1))return null;
 return {quote:q,probability};
}
