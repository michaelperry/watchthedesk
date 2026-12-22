import {fill,sizingFor} from './desk-scenario.mjs';

// A paper contest entry is distinct from an Anchor’s validated allocation.
// Never choose a side on its behalf, guess a probability, or fake a fill.
export function minimumPaperFill(quote,bankroll,now,freshMs=60000){
 const book=quote?.book,observed=Date.parse(book?.observedAt??book?.at);
 if(!Number.isFinite(bankroll)||bankroll<=0||!Number.isSafeInteger(now)||
  !(Date.parse(quote?.startsAt)>now+180000)||!Number.isFinite(observed)||observed>now||observed<now-freshMs||
  !Number.isFinite(book?.minSize)||book.minSize<=0||!Array.isArray(book.asks)||
  !Number.isFinite(quote.fee?.rate)||quote.fee.rate<0||!Number.isFinite(quote.fee?.exponent)||quote.fee.exponent<0)return null;
 const {minStake}=sizingFor(quote,bankroll);
 if(!Number.isFinite(minStake)||minStake<=0||minStake>bankroll)return null;
 const execution=fill(book.asks,minStake,quote.fee,book.minSize);
 if(!execution||execution.spent>minStake+1e-8)return null;
 return {stake:minStake,fill:execution};
}

export function requiredPaperEntry(ballot,packet,now) {
 if(ballot?.decision!=='pass'||ballot.plays?.length!==0)return null;
 const pick=ballot.bestPick;
 const q=packet.quotes.find(q=>q.tokenId===pick?.tokenId);
 if(!q||q.fundable!==true||pick.quote?.marketId!==q.marketId||pick.quote?.outcome!==q.outcome||
  pick.quote?.question!==q.question||!Array.isArray(pick.sources)||!q.matchedSources?.some(s=>pick.sources.includes(s)))return null;
 const probability=pick.probability;
 if(probability!==null&&!(Number.isFinite(probability)&&probability>0&&probability<1))return null;
 const sized=minimumPaperFill(q,packet.options.stake,now);
 if(!sized)return null;
 const expectedProfit=probability===null?null:probability*sized.fill.payout-sized.fill.spent;
 return {kind:'required_paper_bet',recommendation:false,tokenId:q.tokenId,quote:q,probability,...sized,
  expectedProfit,expectedRoi:expectedProfit===null?null:expectedProfit/sized.fill.spent};
}
