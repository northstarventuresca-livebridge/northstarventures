
import { readFileSync } from 'node:fs';
const worker=(await import('data:text/javascript;base64,'+Buffer.from(readFileSync(new URL('./worker.js',import.meta.url))).toString('base64'))).default;
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';import assert from 'node:assert/strict';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const db={prepare(sql){let a=[];return{bind(...args){a=args;return this},async first(){return sqlite.prepare(sql).get(...a)||null},async all(){return{results:sqlite.prepare(sql).all(...a)}},async run(){let r=sqlite.prepare(sql).run(...a);return{meta:{changes:Number(r.changes)}}}}}};
const env={DB:db,ADMIN_EMAIL:"admin@example.invalid",ADMIN_SETUP:"test-setup-only"};
const base='https://preview.example';let customer,admin;
async function call(path,body,cookie){let r=await worker.fetch(new Request(base+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{origin:base,'content-type':'application/json',...(cookie?{cookie}: {})},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);return{status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}}
let r=await call('register',{name:'Test user',email:'customer@example.invalid',password:'unique-test-only-1234',preview:true});assert.equal(r.status,200);customer=r.cookie;
r=await call('logout',{},customer);assert.equal(r.status,200);r=await call('login',{email:'customer@example.invalid',password:'unique-test-only-1234'});assert.equal(r.status,200);customer=r.cookie;
r=await call('register',{name:'Test Admin',email:env.ADMIN_EMAIL,password:'unique-admin-test-1234',preview:true,adminCode:env.ADMIN_SETUP});assert.equal(r.status,200);admin=r.cookie;
r=await call('admin',undefined,customer);assert.equal(r.status,403);
r=await call('admin/inventory',{bars:3,uplights:8,sandbags:6,controllers:1,fog:1},admin);assert.equal(r.status,200);
const start=new Date(Date.now()+86400000*10).toISOString().slice(0,10), end=new Date(Date.now()+86400000*11).toISOString().slice(0,10);
const request={package:'premium',start,end,location:'Test venue',service:'team',fog:true,signature:'Test customer',accept:true};
r=await call('quote',request);assert.equal(r.status,200);assert.equal(r.data.price,724);assert.equal(r.data.availability,'available');
r=await call('bookings',request,customer);assert.equal(r.status,201);let first=r.data.id;
r=await call('bookings',request,customer);assert.equal(r.status,201);let second=r.data.id;
r=await call('bookings',undefined,customer);assert.equal(r.data.bookings.length,2);assert.match(r.data.bookings[0].agreement,/DRAFT/);
r=await call('admin/status',{id:first,status:'approved'},admin);assert.equal(r.status,200);
r=await call('quote',request);assert.equal(r.data.availability,'unavailable');
r=await call('admin/status',{id:second,status:'approved'},admin);assert.equal(r.status,409);
r=await call('cancel',{id:second},customer);assert.equal(r.data.ok,true);
r=await call('admin/status',{id:first,status:'completed'},admin);assert.equal(r.status,200);
r=await call('quote',request);assert.equal(r.data.availability,'available');
console.log('PASS: registration, login, role checks, quote, inventory, rental request, agreement snapshot, approval, overlap rejection, cancellation, completion.');
