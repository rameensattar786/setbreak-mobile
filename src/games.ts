import {tee, type Golf} from './golf'
import type {State,Rest} from './workout'
export const games=['Mini Golf','Tournament','Basketball Flick','Tower Stack','Number Sequence','Muscle Anatomy','Fitness Trivia','Guess the Calories','Letter Lift'] as const
export type Game=typeof games[number]
export type Play={score:number;golf:Golf}
export function createPlay():Play{return {score:0,golf:tee()}}
export function launch(s:State,r:Rest,g:Game){s.last=r.game=g;r.mode='game';const p=s.games[g]??=createPlay();if(g==='Tournament'&&s.active)s.active.course=p;return p}
export function canPlay(s:State,id:string,end:number,g:Game,now:number){const r=s.rest;return !!(s.active&&s.settings.games&&r?.id===id&&r.end===end&&r.mode==='game'&&!r.expired&&r.game===g&&now<end)}
