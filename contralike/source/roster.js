// The playable characters. Every number here is safe to tune.
// run = metres a second, jump = take-off speed, rate = firing speed (1 is normal), scatter = how far shots stray, in radians
export const ROSTER=[
 {id:'vega',name:'Vega',gun:'rifle',run:7.2,jump:16,rate:1,scatter:.008,color:'#ff6a35',ink:'#1b0d08',line:'The all-rounder. No weak spots.',bars:[4,3,3,5]},
 {id:'juno',name:'Juno',gun:'laser',run:6.6,jump:17.7,rate:1,scatter:.008,color:'#35d6ac',ink:'#04201a',line:'Jumps highest, runs a little slower.',bars:[3,5,3,5]},
 {id:'rook',name:'Rook',gun:'spread',run:7.2,jump:16,rate:1.28,scatter:.1,color:'#49b8ea',ink:'#04182a',line:'Fires fastest, but shots stray.',bars:[4,3,5,2]}];
export const BARS=['Run','Jump','Fire rate','Aim'];
