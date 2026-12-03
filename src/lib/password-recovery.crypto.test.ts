import { describe, expect, test } from "vitest";
import { generateRecoveryCode, recoveryHash, encryptRecoveryCode, decryptRecoveryCode } from "./password-recovery.crypto";

describe("secure recovery codes", () => {
  const secret = "test-only-not-a-production-secret";
  test("each random code contains exactly 6 digits", () => {
    const codes = Array.from({ length: 100 }, generateRecoveryCode);
    expect(codes.every(code => /^\d{6}$/.test(code))).toBe(true);
    expect(new Set(codes).size).toBeGreaterThan(90);
  });
  test("only a protected value is stored, and Admin can recover the code", async () => {
    const encrypted = await encryptRecoveryCode(secret, "042381", "student@test.invalid");
    expect(encrypted).not.toContain("042381");
    expect(await decryptRecoveryCode(secret, encrypted, "student@test.invalid")).toBe("042381");
  });
  test("a code cannot be decrypted for another account", async () => {
    const encrypted = await encryptRecoveryCode(secret, "042381", "one@test.invalid");
    await expect(decryptRecoveryCode(secret, encrypted, "other@test.invalid")).rejects.toThrow();
  });
  test("verification hashes bind the code to the student", async () => {
    const hash = await recoveryHash(secret, "code:one@test.invalid:042381");
    expect(hash).not.toContain("042381");
    expect(hash).not.toBe(await recoveryHash(secret, "code:other@test.invalid:042381"));
    expect(hash).not.toBe(await recoveryHash("wrong-secret", "code:one@test.invalid:042381"));
  });
});