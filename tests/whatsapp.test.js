import {test} from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {dispatch, issueReceipt, processWebhook, signatureOK} from "../whatsapp.js";

test("only signed raw bodies pass",()=>{
  const body=Buffer.from('{"a":1}');
  const signature="sha256="+createHmac("sha256","test").update(body).digest("hex");
  assert.ok(signatureOK(body,signature,"test"));
  assert.ok(!signatureOK(Buffer.from("{}"),signature,"test"));
  assert.ok(!signatureOK(body,undefined,"test"));
});

test("offline lifecycle with a real PostgreSQL queue and simulated Cloud API",async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const pool={query:(...args)=>db.query(...args),connect:async()=>({query:(...args)=>db.query(...args),release(){}})};
  const schema=readFileSync("DATABASE_SCHEMA.sql","utf8").replace(/CREATE EXTENSION.*;/,"").replaceAll("uuid_generate_v4()","gen_random_uuid()");
  const admin="00000000-0000-0000-0000-000000000001", driver=admin.replace(/1$/,"2");
  const customer="919100000001", collector="919100000002";
  await db.exec(`create role anon; create role authenticated; create schema auth;
    grant usage on schema auth to authenticated,anon;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as $$select current_setting('app.uid', true)::uuid$$;
    insert into auth.users values ('${admin}'),('${driver}');`);
  await db.exec(schema);
  await db.exec(schema.split("-- BEGIN WHATSAPP")[1]);
  await db.exec(`insert into profiles(id,email,full_name,phone,role) values
    ('${admin}','a','Admin','9100000001','admin'), ('${driver}','b','Driver','9100000002','vendor');
    insert into vendors(user_id,business_name,service_areas,verification_status,account_type)
    values ('${driver}','Test',array['Delhi'],'approved','collector');
    grant insert,update on pickup_requests to anon;
    set role anon;
    insert into pickup_requests(id,guest_phone,guest_name,category_id,pincode,city,state,address)
    values ('REQ-TEST','9100000001','Guest','cat-1','110001','Delhi','Delhi','Main Street');
    reset role;`);
  const sent=[];
  const drain=async()=>{while(await dispatch(pool,async body=>{
    sent.push(body);
    return {id:"wamid."+sent.length,state:"submitted"};
  })) assert.ok(sent.length<30)};
  const hook=value=>processWebhook(pool,{object:"whatsapp_business_account",entry:[{changes:[{field:"messages",
    value:{metadata:{phone_number_id:"p"},...value}}]}]},"p");
  let seq=0;
  const reply=(from,content)=>hook({messages:[{from,id:"m"+(++seq),timestamp:String(Math.floor(Date.now()/1000)),...content}]});
  const status=async()=> (await db.query("select * from pickup_requests")).rows[0];
  await drain();
  assert.equal(sent.length,0);
  await reply(customer,{text:{body:"START REQ-TEST"}});
  await reply(collector,{text:{body:"START"}});
  await drain();
  assert.equal(sent[0].template.name,"we_booking");
  const button=(body,i)=>({button:{payload:body.template.components[i].parameters[0].payload}});
  await reply(customer,button(sent[0],1));
  await drain();
  assert.equal(sent[1].interactive.type,"location_request_message");
  const location={type:"location",location:{latitude:28.6,longitude:77.2}};
  await reply(collector,location);
  assert.equal((await status()).latitude,null);
  await reply(customer,location);
  await reply(customer,{...location,location:{latitude:25,longitude:76}});
  assert.equal((await status()).latitude,28.6);
  const assign=async()=>{await db.exec(`update pickup_requests set status='assigned',vendor_id='${driver}'`);await drain()};
  await assign();
  const offer=()=>sent.filter(b=>b.template?.name==="we_assignment").at(-1);
  const first=offer();
  await reply(customer,button(first,1));
  assert.equal((await status()).status,"assigned");
  await reply(collector,button(first,2));
  assert.equal((await status()).vendor_id,null);
  await assign();
  await reply(collector,button(first,1));
  assert.equal((await status()).status,"assigned");
  const accept={...button(offer(),1),id:"same"};
  await reply(collector,accept);
  await reply(collector,accept);
  assert.equal((await status()).status,"accepted");
  await drain();
  assert.equal(sent.filter(s=>s.template?.components[0].parameters[1]?.text==="accepted").length,1);
  const receipt={quantity:"2.5",unit:"kg",rate:"50",method:"Cash"};
  assert.equal(await issueReceipt(pool,"REQ-TEST",admin,receipt),false);
  await db.exec("update pickup_requests set status='completed'");
  assert.equal(await issueReceipt(pool,"REQ-TEST",admin,receipt),true);
  assert.equal(await issueReceipt(pool,"REQ-TEST",admin,receipt),false);
  await drain();
  assert.equal(sent.at(-1).template.components[0].parameters[4].text,"125.00");
  await hook({statuses:["read","delivered","sent"].map(status=>({id:"wamid."+sent.length,status}))});
  assert.equal((await db.query("select state from wa.jobs where kind='receipt'")).rows[0].state,"read");
  await reply(customer,{text:{body:"STOP"}});
  assert.equal((await db.query("select opted from wa.contacts where phone=$1",[customer])).rows[0].opted,false);
  await db.exec("set role authenticated");
  await assert.rejects(db.query("select * from wa.jobs"));
});

test("HTTP challenge, webhook signature, admin authentication and disabled mode",async t=>{
  const {default:express}=await import("express");
  const {installWhatsApp}=await import("../whatsapp.js");
  const app=express();
  installWhatsApp(app,{WHATSAPP_ENABLED:"false"});
  const server=app.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await new Promise(resolve=>server.once("listening",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/api/whatsapp";
  assert.equal((await fetch(url+"/webhook")).status,404);
  installWhatsApp(app,{
    WHATSAPP_ENABLED:"true",WHATSAPP_GRAPH_VERSION:"v27.0",WHATSAPP_PHONE_ID:"123",VITE_WHATSAPP_NUMBER:"919650466229",
    VITE_SUPABASE_URL:"http://127.0.0.1",VITE_SUPABASE_ANON_KEY:"test-only",
    WHATSAPP_DATABASE_URL:"postgresql://localhost:1/test",WHATSAPP_APP_SECRET:"test-secret",
    WHATSAPP_TOKEN:"test",WHATSAPP_VERIFY_TOKEN:"challenge-token"
  }, {startWorker:false});
  const challenge=url+"/webhook?hub.mode=subscribe&hub.challenge=12345&hub.verify_token=";
  assert.equal((await fetch(challenge+"wrong")).status,403);
  assert.equal(await (await fetch(challenge+"challenge-token")).text(),"12345");
  assert.equal((await fetch(url+"/admin/REQ-TEST")).status,401);
  const body=JSON.stringify({object:"whatsapp_business_account",entry:[]});
  const post=signature=>fetch(url+"/webhook",{method:"POST",body,headers:{
    "Content-Type":"application/json","x-hub-signature-256":signature
  }});
  assert.equal((await post("invalid")).status,401);
  const signature="sha256="+createHmac("sha256","test-secret").update(body).digest("hex");
  assert.equal((await post(signature)).status,200);
});

test("template drafts use the same parameters and buttons as the sender",async()=>{
  const {messageFor}=await import("../whatsapp.js");
  const drafts=JSON.parse(readFileSync("whatsapp-templates.json","utf8"));
  for (const kind of ["booked","offer","new_pin","completed","receipt"]) {
    const {template}=messageFor({kind,id:"example"},{id:"REQ-TEST"},{quantity:1,unit:"kg",rate:2,total:2,method:"Cash"});
    const draft=drafts.find(d=>d.name===template.name);
    assert.equal(template.components[0].parameters.length,draft.components[0].example.body_text[0].length);
    assert.equal(template.components.length-1,draft.components[1]?.buttons.length||0);
  }
});
