import { afterAll, expect, test } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const key = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
const url = process.env["SUPABASE_URL"] ?? "";
const integration = key && url ? test : test.skip;
const db = createClient<Database>(url || "http://localhost", key || "test-not-configured", {
  auth: { persistSession: false },
  global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_")) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  } },
});
const students: string[] = [];

async function account(credits: number) {
  const studentName = `credit-check-${crypto.randomUUID()}`;
  students.push(studentName);
  const { error } = await db.from("student_accounts").insert({
    student_name: studentName,
    credits_messages: credits,
    free_used: false,
    weight_estimation_searches: 0,
  });
  expect(error).toBeNull();
  return studentName;
}

async function settle(studentName: string, hasReal: boolean, hasUseful: boolean, operationKey = crypto.randomUUID()) {
  const result = await db.rpc("settle_weight_search", {
    p_student: studentName,
    p_user_id: crypto.randomUUID(),
    p_operation_key: operationKey,
    p_has_real: hasReal,
    p_has_useful: hasUseful,
  });
  expect(result.error).toBeNull();
  return result.data;
}

afterAll(async () => {
  if (!students.length) return;
  await db.from("credit_transactions").delete().in("student_name", students);
  await db.from("payment_requests").delete().in("student_name", students);
  await db.from("student_accounts").delete().in("student_name", students);
});

integration("une donnée réelle débite exactement un crédit et une reprise réseau ne débite pas deux fois", async () => {
  const studentName = await account(3);
  const operationKey = crypto.randomUUID();
  expect(await settle(studentName, true, true, operationKey)).toBe("credit");
  expect(await settle(studentName, true, true, operationKey)).toBe("duplicate");
  const { data } = await db.from("student_accounts").select("credits_messages").eq("student_name", studentName).single();
  expect(data?.credits_messages).toBe(2);
  const { count } = await db.from("credit_transactions").select("id", { count: "exact", head: true }).eq("operation_key", operationKey);
  expect(count).toBe(1);
});

integration("les recherches estimées suivent gratuit, gratuit, payant par groupe de trois", async () => {
  const studentName = await account(3);
  const modes = [];
  for (let index = 0; index < 6; index++) modes.push(await settle(studentName, false, true));
  expect(modes).toEqual(["free_estimate", "free_estimate", "credit", "free_estimate", "free_estimate", "credit"]);
  const { data } = await db.from("student_accounts").select("credits_messages, weight_estimation_searches").eq("student_name", studentName).single();
  expect(data).toMatchObject({ credits_messages: 1, weight_estimation_searches: 6 });
});

integration("aucun résultat utile ne débite rien et ne compte pas comme estimation", async () => {
  const studentName = await account(3);
  expect(await settle(studentName, false, false)).toBe("none");
  const { data } = await db.from("student_accounts").select("credits_messages, weight_estimation_searches").eq("student_name", studentName).single();
  expect(data).toMatchObject({ credits_messages: 3, weight_estimation_searches: 0 });
});

integration("une recherche réelle sans solde est bloquée sans transaction", async () => {
  const studentName = await account(0);
  expect(await settle(studentName, true, true)).toBe("blocked");
  const { count } = await db.from("credit_transactions").select("id", { count: "exact", head: true }).eq("student_name", studentName);
  expect(count).toBe(0);
});

integration("deux validations simultanées d'une même commande n'attribuent les crédits qu'une fois", async () => {
  const studentName = await account(0);
  const { data: order, error } = await db.from("payment_requests").insert({
    student_name: studentName,
    plan_id: "p5",
    messages: 5,
    amount_ar: 2000,
    proof_path: `proofs/test-${crypto.randomUUID()}.png`,
    reference: `CMD-TEST-${crypto.randomUUID().slice(0, 8)}`,
  }).select("id").single();
  expect(error).toBeNull();
  const approvals = await Promise.all([
    db.rpc("review_payment_request_atomic", { p_id: order!.id, p_decision: "approved", p_note: "" }),
    db.rpc("review_payment_request_atomic", { p_id: order!.id, p_decision: "approved", p_note: "" }),
  ]);
  expect(approvals.filter((result) => result.error === null)).toHaveLength(1);
  const { data } = await db.from("student_accounts").select("credits_messages").eq("student_name", studentName).single();
  expect(data?.credits_messages).toBe(5);
  const { count } = await db.from("credit_transactions").select("id", { count: "exact", head: true }).eq("operation_key", `payment:${order!.id}`);
  expect(count).toBe(1);
});
