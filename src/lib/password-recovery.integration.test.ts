import { beforeAll, afterAll, expect, test } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import type { Database } from "@/integrations/supabase/types";
import { recoveryHash, encryptRecoveryCode } from "./password-recovery.crypto";

// Run only against a dedicated Auth test account, never an existing student's account.
const accountFile = process.env['RECOVERY_TEST_ACCOUNT_FILE'];
const integration = accountFile ? test : test.skip;
let email = "";
const key = process.env['SUPABASE_SERVICE_ROLE_KEY'] ?? "";
const url = process.env['SUPABASE_URL'] ?? "http://localhost";
const secret = process.env['PASSWORD_RECOVERY_KEY'] ?? "";
const db = createClient<Database>(url, key || "test-not-configured", { auth: { persistSession: false }, global: { fetch: (input, init) => {
  const headers = new Headers(init?.headers);
  if (key.startsWith("sb_")) headers.delete("Authorization");
  headers.set("apikey", key); return fetch(input, { ...init, headers });
} } });

beforeAll(async () => {
  if (!accountFile) return;
  const account = JSON.parse(await readFile(accountFile, "utf8"));
  if (!account.email.startsWith("recovery-check-")) throw new Error("Dedicated test account required");
  email = account.email;
  await db.from("password_reset_requests").delete().eq("email", email);
});
afterAll(async () => { if (email) await db.from("password_reset_requests").delete().eq("email", email); });

async function request() {
  const id = crypto.randomUUID();
  const { error } = await db.rpc("request_password_reset", { p_id: id, p_email: email, p_hash: await recoveryHash(secret, `code:${email}:042381`), p_cipher: await encryptRecoveryCode(secret, "042381", email) });
  expect(error).toBeNull();
  return id;
}
async function clear() { await db.from("password_reset_requests").delete().eq("email", email); }
async function verify(code: string, grant = "test-grant") {
  const result = await db.rpc("verify_password_reset", { p_email: email, p_hash: await recoveryHash(secret, `code:${email}:${code}`), p_grant: grant });
  expect(result.error).toBeNull(); return result.data;
}

integration("codes expire exactly 10 minutes after creation", async () => {
  await clear(); const id = await request();
  const { data } = await db.from("password_reset_requests").select("created_at,expires_at").eq("id", id).single();
  expect(data).not.toBeNull();
  expect(Date.parse(data?.expires_at ?? "") - Date.parse(data?.created_at ?? "")).toBe(600000);
  await db.from("password_reset_requests").update({ expires_at: new Date(Date.now() - 1000).toISOString() }).eq("id", id);
  expect(await verify("042381")).toBe(false);
});
integration("a repeated request within one minute is rejected", async () => {
  await clear(); await request();
  const { error } = await db.rpc("request_password_reset", { p_id: crypto.randomUUID(), p_email: email, p_hash: "test", p_cipher: "test" });
  expect(error?.message).toContain("iray minitra");
});
integration("a new request invalidates previous codes and grants", async () => {
  await clear(); const old = await request();
  expect(await verify("042381")).toBe(true);
  await db.from("password_reset_requests").update({ created_at: new Date(Date.now() - 61000).toISOString() }).eq("id", old);
  await request();
  const { data } = await db.from("password_reset_requests").select("status,grant_hash,code_ciphertext").eq("id", old).single();
  expect(data).toMatchObject({ status: "invalidated", grant_hash: null, code_ciphertext: null });
});
integration("five incorrect attempts lock the code, even if the next code is correct", async () => {
  await clear(); const id = await request();
  for (let i = 0; i < 5; i++) expect(await verify("999999")).toBe(false);
  expect(await verify("042381")).toBe(false);
  const { data } = await db.from("password_reset_requests").select("attempts,status,code_ciphertext").eq("id", id).single();
  expect(data).toMatchObject({ attempts: 5, status: "locked", code_ciphertext: null });
});
integration("a code is single-use and its grant can be claimed only once", async () => {
  await clear(); await request();
  expect(await verify("042381", "single-use-grant")).toBe(true);
  expect(await verify("042381", "other-grant")).toBe(false);
  const wrong = await db.rpc("claim_password_reset", { p_email: "other-account@example.com", p_grant: "single-use-grant" });
  expect(wrong.data).toBeNull();
  const first = await db.rpc("claim_password_reset", { p_email: email, p_grant: "single-use-grant" });
  expect(first.data).toBeTruthy();
  const replay = await db.rpc("claim_password_reset", { p_email: email, p_grant: "single-use-grant" });
  expect(replay.data).toBeNull();
});