import express from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const mobile = /^91[6-9]\d{9}$/;
const active = ["pending", "assigned","accepted","in_progress"];
const statuses = {
  pending: "waiting for reassignment", assigned: "collector assigned", accepted: "accepted",
  in_progress: "in progress", completed: "completed", cancelled: "cancelled",
  pin_saved: "pickup pin updated", withdrawn: "no longer assigned to you",
};
const lookup = `SELECT r.id,r.status,r.vendor_id,r.latitude,r.longitude,r.address,r.city,r.state,r.pincode,
  c.category_name,wa.mobile(CASE WHEN r.customer_id IS NULL THEN r.guest_phone ELSE p.phone END) customer,
  wa.mobile(d.phone) driver,v.verification_status,v.account_type
  FROM public.pickup_requests r JOIN public.categories c ON c.id=r.category_id
  LEFT JOIN public.profiles p ON p.id=r.customer_id LEFT JOIN public.profiles d ON d.id=r.vendor_id
  LEFT JOIN public.vendors v ON v.user_id=d.id WHERE r.id=$1`;
const one = async (db,sql,params=[]) => (await db.query(sql,params)).rows[0];
async function transaction(pool,fn) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const result = await fn(db);
    await db.query("COMMIT");
    return result;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  } finally { db.release(); }
}

export function signatureOK(body, signature, secret) {
  if (!/^sha256=[a-f0-9]{64}$/.test(signature || "")) return false;
  const expected = createHmac("sha256",secret).update(body).digest();
  return timingSafeEqual(expected, Buffer.from(signature.slice(7),"hex"));
}

function template(name, values, buttons=[]) {
  return {type:"template",template:{
    name: "we_" + name, language:{code:"en_US"},
    components:[
      {type:"body",parameters:values.map(value => ({
        type:"text", text:String(value).replace(/\s+/g," ").trim().slice(0,300) || "-"
      }))},
      ...buttons.map((payload,index)=>({type:"button",sub_type:"quick_reply",index:String(index),
        parameters:[{type:"payload",payload}]}))
    ]
  }};
}

export function messageFor(job,r,receipt) {
  const pin = Number.isFinite(r.latitude) && Number.isFinite(r.longitude) &&
    Math.abs(r.latitude)<=90 && Math.abs(r.longitude)<=180 && (r.latitude || r.longitude)
    ? "https://www.google.com/maps/search/?api=1&query=" + r.latitude + "," + r.longitude
    : "Pin unavailable. Contact dispatch.";
  if (job.kind==="booked") return template("booking",[r.id],["pin:"+job.id]);
  if (job.kind==="offer") return template("assignment",[r.id,r.category_name,
    [r.address,r.city,r.state,r.pincode].join(", "),pin],["accept:"+job.id,"reject:"+job.id]);
  if (job.kind==="new_pin") return template("pin",[r.id,pin]);
  if (job.kind==="receipt") return template("receipt",[r.id,receipt.quantity,receipt.unit,receipt.rate,receipt.total,receipt.method]);
  if (job.kind==="location") return {type:"interactive", interactive:{
    type:"location_request_message",body:{text:"Share the pickup entrance for "+r.id+" within 10 minutes. This replaces the saved pin. Share only if you are at the pickup address."},
    action:{name:"send_location"}
  }};
  if (!statuses[job.kind]) throw new Error("Unknown message type");
  return template("status",[r.id,statuses[job.kind]]);
}

const receiptSQL = "SELECT quantity,unit,rate,round(quantity*rate,2) total,method,issued_at FROM wa.receipts WHERE pickup=$1";
async function eligible(db,j) {
  const r = await one(db,lookup,[j.pickup]);
  if (!r || j.error==='closed') return;
  if (j.assignee) {
    if (j.kind==="withdrawn") {
      if (r.vendor_id===j.assignee && r.status!=="cancelled") return;
    } else if (j.assignee!==r.vendor_id || r.driver!==j.phone || r.account_type!=="collector" ||
      r.verification_status!=="approved" || !active.includes(r.status)) return;
  } else if (r.customer!==j.phone) return;
  if (j.kind==="offer" && (r.status!=="assigned" || j.error==="closed")) return;
  if (j.kind==="receipt" && r.status!=="completed") return;
  if (["location","booked","pin_saved"].includes(j.kind) && !active.includes(r.status)) return;
  if (active.concat("cancelled","completed").includes(j.kind) && j.kind!==r.status) return;
  return r;
}

// Claim before calling Meta. An ambiguous timeout is held for review, never blindly resent.
export async function dispatch(pool,send) {
  const task = await transaction(pool,async db=>{
    const j = await one(db,`SELECT * FROM wa.jobs WHERE state='queued'
      ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED`);
    if (!j) return;
    const r = await eligible(db,j);
    const contact = await one(db,"SELECT opted FROM wa.contacts WHERE phone=$1",[j.phone]);
    const stale = Date.now()-new Date(j.created_at).getTime() > (j.kind==="location"? 600000 : 86400000);
    const state = !r || stale ? "expired" : contact?.opted ? "sending" : "no_consent";
    await db.query("UPDATE wa.jobs SET state=$2,touched=now() WHERE id=$1",[j.id,state]);
    if (state!=="sending") return {skip:true};
    const receipt = j.kind==="receipt" ? await one(db,receiptSQL,[j.pickup]) : null;
    return {id:j.id,body:{messaging_product:"whatsapp",to:j.phone,biz_opaque_callback_data:j.id,...messageFor(j,r,receipt)}};
  });
  if (!task) return false;
  if (task.skip) return true;
  let result;
  try { result = await send(task.body); }
  catch { result={state:"unknown",error:"network"}; }
  await pool.query(`UPDATE wa.jobs SET state=CASE WHEN state='sending' THEN $2 ELSE state END,
    wamid=coalesce(wamid,$3),error=coalesce(error,$4),touched=now() WHERE id=$1`,
    [task.id,result.state,result.id??null,result.error??null]);
  return true;
}

async function delivery(db,s) {
  if (!s.id || !["sent","delivered","read","failed"].includes(s.status)) return;
  const ref = uuid.test(s.biz_opaque_callback_data) ? s.biz_opaque_callback_data : null;
  await db.query(`UPDATE wa.jobs SET wamid=$1,state=$2,touched=now(),
    error=coalesce(error,$4) WHERE (wamid=$1 OR (id=$3 AND wamid IS NULL))
    AND state NOT IN ('read','failed') AND NOT (state='delivered' AND $2 IN ('sent','failed'))`,
    [s.id,s.status,ref,s.errors?.[0]?.code?.toString()??null]);
}

export async function inbound(db,m) {
  const from=m.from;
  if (!mobile.test(from) || !m.id || !Number.isFinite(Number(m.timestamp))) return;
  if (!await one(db,"INSERT INTO wa.inbound(id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id",[m.id])) return;
  const text=m.text?.body?.trim() || "";
  const start=/^START(?:\s+(REQ-[A-Za-z0-9-]{1,46}))?$/i.exec(text);
  if (start || /^STOP$/i.test(text)) {
    const opted=!!start;
    const changed=await one(db,`INSERT INTO wa.contacts(phone,opted,changed_at,source_id)
      VALUES ($1,$2,to_timestamp($3),$4) ON CONFLICT(phone) DO UPDATE SET
      opted=excluded.opted,changed_at=excluded.changed_at,source_id=excluded.source_id
      WHERE wa.contacts.changed_at<excluded.changed_at OR
      (wa.contacts.changed_at=excluded.changed_at AND NOT excluded.opted) RETURNING phone`,
      [from,opted,Number(m.timestamp),m.id]);
    if (!changed) return;
    if (!opted) {
      await db.query("UPDATE wa.jobs SET state='stopped' WHERE phone=$1 AND state='queued'",[from]);
      return;
    }
    // Resume only the requested booking or still-active offers, never a backlog.
    await db.query(`UPDATE wa.jobs j SET state='queued',created_at=now() FROM public.pickup_requests r
      WHERE j.pickup=r.id AND j.phone=$1 AND j.state='no_consent' AND
      ((j.pickup=$2 AND j.kind='booked' AND r.status IN ('pending','assigned','accepted','in_progress'))
       OR (j.kind='offer' AND j.error IS NULL AND j.assignee=r.vendor_id AND r.status='assigned')
       OR (j.pickup=$2 AND j.kind='receipt' AND r.status='completed'))`,[from,start[1]??null]);
    return;
  }
  if (!await one(db,"SELECT phone FROM wa.contacts WHERE phone=$1 AND opted AND changed_at<=to_timestamp($2)",[from,Number(m.timestamp)])) return;
  if (m.type==="location") {
    const {latitude:lat,longitude:lon}=m.location || {};
    if (!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||(!lat&&!lon)) return;
    // Do not guess which address to overwrite when the sender has multiple recent prompts.
    if (!m.context?.id && await one(db,`SELECT 1 FROM wa.jobs WHERE phone=$1 AND kind='location'
      AND created_at>now()-interval '10 minutes' AND wamid IS NOT NULL
      GROUP BY phone HAVING count(DISTINCT pickup)>1`,[from])) return;
    const prompt=await one(db,`SELECT * FROM wa.jobs WHERE phone=$1 AND kind='location'
      AND state IN ('submitted','sent','delivered','read') AND error IS NULL
      AND created_at>now()-interval '10 minutes' AND date_trunc('second',created_at)<=to_timestamp($2)
      AND ($3::text IS NULL OR wamid=$3) ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
      [from,Number(m.timestamp),m.context?.id??null]);
    if (!prompt) return;
    await db.query("SELECT id FROM public.pickup_requests WHERE id=$1 FOR UPDATE",[prompt.pickup]);
    if (!await eligible(db,prompt)) return;
    await db.query(`UPDATE public.pickup_requests SET latitude=$2,longitude=$3
      WHERE id=$1 AND status IN ('pending','assigned','accepted','in_progress')`,[prompt.pickup,lat,lon]);
    await db.query("UPDATE wa.jobs SET error='closed' WHERE id=$1",[prompt.id]);
    return;
  }
  const [action,id] = (m.button?.payload || m.interactive?.button_reply?.id || "").split(":");
  if (!uuid.test(id)) return;
  const job=await one(db,`SELECT * FROM wa.jobs WHERE id=$1 AND phone=$2 AND error IS NULL
    AND state IN ('submitted','sent','delivered','read') AND ($3::text IS NULL OR wamid=$3)`,
    [id,from,m.context?.id??null]);
  if (!job) return;
  await db.query("SELECT id FROM public.pickup_requests WHERE id=$1 FOR UPDATE",[job.pickup]);
  const current=await one(db,"SELECT * FROM wa.jobs WHERE id=$1 AND error IS NULL",[id]);
  if (!current || !await eligible(db,current)) return;
  if (action==="pin" && job.kind==="booked") {
    await db.query("SELECT phone FROM wa.contacts WHERE phone=$1 FOR UPDATE",[from]);
    await db.query("UPDATE wa.jobs SET error='closed',state=CASE WHEN state='queued' THEN 'expired' ELSE state END WHERE phone=$1 AND kind='location' AND error IS NULL",[from]);
    await db.query("INSERT INTO wa.jobs(pickup,kind,phone) VALUES ($1,'location',$2)",[job.pickup,from]);
  } else if (job.kind==="offer" && ["accept","reject"].includes(action)) {
    await db.query(`UPDATE public.pickup_requests SET status=$3::public.pickup_status,
      vendor_id=CASE WHEN $3::public.pickup_status='pending' THEN NULL ELSE vendor_id END
      WHERE id=$1 AND vendor_id=$2 AND status='assigned'`,
      [job.pickup,job.assignee,action==="accept"?"accepted":"pending"]);
  }
}


export async function processWebhook(pool,body,phoneId) {
  if (body.object !== "whatsapp_business_account") return;
  for (const entry of body.entry??[]) for (const {field,value} of entry.changes??[]) {
    if (field!=="messages" || value?.metadata?.phone_number_id!==phoneId) continue;
    for (const s of value.statuses??[]) await delivery(pool,s);
    for (const m of value.messages??[]) await transaction(pool,db=>inbound(db,m));
  }
}

export async function issueReceipt(pool,id,admin,{quantity,rate,method,unit}) {
  if (!/^\d{1,7}(\.\d{1,3})?$/.test(String(quantity)) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(rate)) ||
      !(quantity>0 && rate>0 && quantity*rate>=0.01) || !["kg","pcs"].includes(unit) ||
      (unit==="pcs" && !Number.isInteger(Number(quantity))) || !["Cash","UPI","Bank"].includes(method)) return false;
  return transaction(pool,async db=>{
    const r=await one(db,lookup+" FOR UPDATE OF r",[id]);
    if (r?.status!=="completed" || !r.customer) return false;
    const receipt=await one(db,`INSERT INTO wa.receipts(pickup,quantity,rate,method,unit,issued_by)
      VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING pickup`,[id,quantity,rate,method,unit,admin]);
    if (!receipt) return false;
    await db.query("INSERT INTO wa.jobs(pickup,phone,kind) VALUES ($1,$2,'receipt')",[id,r.customer]);
    return true;
  });
}

export function installWhatsApp(app,env=process.env,{startWorker=true}={}) {
  if (env.WHATSAPP_ENABLED!=="true") return;
  for (const key of ["WHATSAPP_DATABASE_URL","WHATSAPP_TOKEN","WHATSAPP_PHONE_ID","WHATSAPP_APP_SECRET",
    "WHATSAPP_VERIFY_TOKEN","WHATSAPP_GRAPH_VERSION","VITE_SUPABASE_URL","VITE_SUPABASE_ANON_KEY"]) {
    if (!env[key]) throw new Error("Missing "+key);
  }
  if (!/^v\d+\.\d+$/.test(env.WHATSAPP_GRAPH_VERSION) || !/^\d+$/.test(env.WHATSAPP_PHONE_ID)) throw new Error("Invalid Graph configuration");
  if (!/^[1-9]\d{7,14}$/.test(env.VITE_WHATSAPP_NUMBER || "") || env.WHATSAPP_PHONE_ID===env.VITE_WHATSAPP_NUMBER) {
    throw new Error("Configure the international sender number and its separate Meta phone number ID");
  }
  const pool=new pg.Pool({connectionString:env.WHATSAPP_DATABASE_URL,max:4,connectionTimeoutMillis:5000,
    ssl:{rejectUnauthorized:true,...(env.WHATSAPP_DB_CA && {ca:env.WHATSAPP_DB_CA.replace(/\\n/g,"\n")})}});
  pool.on("error",()=>console.error("WhatsApp database unavailable"));
  const auth=createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const router=express.Router();
  const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
  router.get("/webhook",(req,res)=>{
    if (req.query["hub.mode"]!=="subscribe" || req.query["hub.verify_token"]!==env.WHATSAPP_VERIFY_TOKEN) return res.sendStatus(403);
    res.type("text/plain").send(String(req.query["hub.challenge"]));
  });
  router.post("/webhook",express.raw({type:"application/json",limit:"3mb"}),route(async(req,res)=>{
    if (!Buffer.isBuffer(req.body) || !signatureOK(req.body,req.get("x-hub-signature-256"),env.WHATSAPP_APP_SECRET)) return res.sendStatus(401);
    await processWebhook(pool,JSON.parse(req.body.toString("utf8")),env.WHATSAPP_PHONE_ID);
    res.sendStatus(200);
  }));
  router.use("/admin",route(async(req,res,next)=>{
    res.set("Cache-Control","no-store");
    const token=req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.sendStatus(401);
    const {data,error}=await auth.auth.getUser(token);
    if (error || !data.user || !await one(pool,"SELECT id FROM public.profiles WHERE id=$1 AND role='admin'",[data.user.id])) return res.sendStatus(403);
    res.locals.admin=data.user.id;
    next();
  }));
  router.get("/admin/:id",route(async(req,res)=>{
    const args=[req.params.id];
    const jobs=await pool.query(`SELECT j.kind,j.state,j.created_at,j.assignee IS NOT NULL AS collector,
      nullif(j.error,'closed') AS error,coalesce(c.opted,false) AS opted
      FROM wa.jobs j LEFT JOIN wa.contacts c ON j.phone=c.phone WHERE j.pickup=$1 ORDER BY j.created_at DESC LIMIT 40`,args);
    res.json({jobs:jobs.rows,receipt:await one(pool,receiptSQL,args)??null});
  }));
  router.post("/admin/:id/receipt",express.json({limit:"4kb"}),route(async(req,res)=>{
    const ok=await issueReceipt(pool,req.params.id,res.locals.admin,req.body||{});
    res.status(ok?201:409).json({ok});
  }));
  router.use((err,req,res,next)=>{
    console.error("WhatsApp request failed",err.code || "request");
    res.sendStatus(500);
  });
  app.use("/api/whatsapp",router);

  const send=async body=>{
    const response=await fetch("https://graph.facebook.com/"+env.WHATSAPP_GRAPH_VERSION+"/"+env.WHATSAPP_PHONE_ID+"/messages",{
      method:"POST",headers:{Authorization:"Bearer "+env.WHATSAPP_TOKEN,"Content-Type":"application/json"},
      body:JSON.stringify(body),signal:AbortSignal.timeout(15000)
    });
    const data=await response.json();
    return response.ok && data.messages?.[0]?.id ? {state:"submitted",id:data.messages[0].id}
      : {state:"failed",error:String(data.error?.code||response.status)};
  };
  async function tick() {
    try {
      await pool.query("UPDATE wa.jobs SET state='unknown' WHERE state='sending' AND touched<now()-interval '2 minutes'");
      for(let i=0;i<20 && await dispatch(pool,send);i++) { /* drain a bounded batch */ }
    } catch(e) { console.error("WhatsApp worker failed",e.code || "database"); }
    finally { setTimeout(tick,4000).unref(); }
  }
  if (startWorker) void tick();
}

