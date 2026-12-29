import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";

test("Only an existing admin may promote a matching confirmed customer", async () => {
  const db = new PGlite();
  const sql=readFileSync("ADMIN_PROMOTION_SETUP.sql","utf8").replace(/\r\n/g,"\n").trim();
  assert(readFileSync("DATABASE_SCHEMA.sql","utf8").replace(/\r\n/g,"\n").includes(sql));
  const id = (n:number) => "00000000-0000-0000-0000-00000000000"+n;
  const call = (n:number,email="user"+n+"@example.test") =>
    db.query("select public.promote_customer_to_admin($1,$2) as promoted",[id(n),email]);
  try {
    await db.exec(`
      CREATE ROLE anon;
      CREATE ROLE authenticated;
      CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('test.uid')::uuid $$;
      CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz);
      CREATE TYPE user_role AS ENUM ('customer','vendor','admin');
      CREATE TABLE profiles(id uuid PRIMARY KEY, role user_role, email text, full_name text, phone text, avatar_url text);
      CREATE TABLE vendors(user_id uuid);
      GRANT ALL ON profiles TO authenticated;
      CREATE POLICY legacy ON profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
    `);
    for(let i=1;i<=5;i++) {
      await db.query("INSERT INTO auth.users VALUES ($1,$2,$3)",[id(i),"user"+i+"@example.test",i===4?null:new Date()]);
      await db.query("INSERT INTO profiles(id,role,email) VALUES ($1,$2,$3)",[id(i),i===1?"admin":i===3?"vendor":"customer","user"+i+"@example.test"]);
    }
    await db.query("INSERT INTO vendors VALUES ($1)",[id(5)]);
    await db.exec(sql);
    await db.exec(sql);
    await db.exec("SET ROLE anon");
    await assert.rejects(call(2),/permission denied/);
    await db.exec("RESET ROLE; SET ROLE authenticated; SET test.uid='"+id(2)+"'");
    await assert.rejects(call(2),/Admin access required/);
    await assert.rejects(call(4),/Admin access required/);
    await assert.rejects(db.exec("UPDATE profiles SET role='admin'"),/permission denied/);
    await assert.rejects(db.query("INSERT INTO profiles(id,role) VALUES ($1,'admin')",[id(6)]),/row-level security/);
    await db.exec("SET test.uid='"+id(1)+"'");
    await assert.rejects(call(1),/Admin access required/);
    await assert.rejects(call(2,"other@example.test"),/confirmed customer/);
    for(const n of [3,4,5]) await assert.rejects(call(n),/confirmed customer/);
    assert.deepEqual((await call(2)).rows,[{promoted:id(2)}]);
    await assert.rejects(call(2),/confirmed customer/);
    await db.exec("RESET ROLE");
    assert.deepEqual((await db.query("select granted_by,promoted_id from wastedge_private.admin_promotions")).rows,[{granted_by:id(1),promoted_id:id(2)}]);
  } finally {await db.close();}
});
