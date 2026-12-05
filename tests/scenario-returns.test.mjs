import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fill} from '../lib/desk-scenario.mjs';
const window={};runInNewContext(readFileSync(new URL('../public/desk-scenario.js',import.meta.url),'utf8'),{window,document:{getElementById:()=>null}});
const {payoffFor,planReturns}=window.deskScenario;
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`);
const book=price=>[{price:String(price),size:'100000'}],fee={rate:.05,exponent:1};

test('if-win return, expected bet ROI and expected bankroll ROI have distinct denominators',()=>{
 const f=fill(book(.5),25,fee,1),p={fill:f,probability:.6};
 const result=planReturns({plays:[p],roi:999,expectedProfit:999},100),payoff=payoffFor(f,.6);
 near(payoff.payout,25/.5125);near(payoff.winProfit,25/.5125-25);near(payoff.winRoi,1/.5125-1);
 near(result.expectedProfit,.6*25/.5125-25);near(result.betRoi,.6/.5125-1);near(result.bankrollRoi,(.6*25/.5125-25)/100);
 near(result.cash,75);assert.notEqual(result.betRoi,result.bankrollRoi);assert.notEqual(payoff.winRoi,result.betRoi);
});
test('the screenshot watchlist prices have conditional win ROI without an estimated probability',()=>{
 for(const [price,costPerShare] of [[.4,.412],[.66,.67122]]){
  const result=payoffFor(fill(book(price),100,fee,1),null);
  near(result.payout,100/costPerShare);near(result.winProfit,100/costPerShare-100);near(result.winRoi,1/costPerShare-1);
  assert.equal(result.expectedProfit,null);assert.equal(result.expectedRoi,null);
 }
 const pass=planReturns({decision:'pass',plays:[]},100);
 assert.equal(pass.betRoi,null);assert.equal(pass.bankrollRoi,0);assert.equal(pass.expectedProfit,0);assert.equal(pass.cash,100);
});
test('multiple positions use their actual captured fills and keep unbet cash in the bankroll',()=>{
 const plays=[{fill:fill(book(.25),30,fee,1),probability:.4},{fill:fill(book(.6),20,fee,1),probability:.7}];
 const result=planReturns({plays},250),profit=.4*30/.259375-30+.7*20/.612-20;
 near(result.spent,50);near(result.cash,200);near(result.expectedProfit,profit);near(result.betRoi,profit/50);near(result.bankrollRoi,profit/250);
});
test('missing depth or a probability estimate never becomes a zero or invented expected bet return',()=>{
 assert.equal(payoffFor(null,.6),null);assert.equal(payoffFor({spent:0,shares:100},.6),null);
 const f=fill(book(.5),25,fee,1);
 for(const p of [null,undefined,NaN,60,-1])assert.equal(payoffFor(f,p).expectedRoi,null);
 assert.equal(planReturns({plays:[{fill:f,probability:null}]},100).betRoi,null);
 assert.equal(planReturns({plays:[{fill:null,probability:.6}]},100),null);
});
