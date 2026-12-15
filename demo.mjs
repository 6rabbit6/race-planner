import { planMeet } from './planner.mjs';
const fake = Array.from({length: 9}, (_, i) => ({athleteId: 'DEMO-'+(i+1), event: '300m', division: 'U10'}));
const extra = fake.slice(0,3).map(x=>({...x,event:'500m'}));
console.log(JSON.stringify(planMeet([...fake,...extra],{capacity:5,startBib:101,intervalMinutes:4}),null,2));

