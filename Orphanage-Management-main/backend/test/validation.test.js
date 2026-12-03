const test = require("node:test");
const assert = require("node:assert/strict");

const {
    isValidEmail,
    isValidPhone,
    normalizeEmail,
    normalizePhone,
    parseLogin,
    parsePositiveAmount
} = require("../utils/validation");

test("normalizes and validates email login", () => {
    assert.equal(normalizeEmail("  Donor@Example.com "), "donor@example.com");
    assert.equal(isValidEmail("donor@example.com"), true);
    assert.deepEqual(parseLogin("Donor@Example.com", "mobile"), {
        type: "email",
        value: "donor@example.com",
        query: { email: "donor@example.com" }
    });
});

test("accepts an exact 10-digit mobile and normalizes Indian country code", () => {
    assert.equal(isValidPhone("9876543210"), true);
    assert.equal(normalizePhone("+91 98765 43210"), "9876543210");
    assert.deepEqual(parseLogin("9876543210", "mobile").query, {
        mobile: "9876543210"
    });
});

test("rejects malformed login and money values", () => {
    assert.equal(parseLogin("12345", "phone"), null);
    assert.equal(parseLogin("invalid@example", "phone"), null);
    assert.equal(parsePositiveAmount(0), null);
    assert.equal(parsePositiveAmount("not-money"), null);
    assert.equal(parsePositiveAmount("125.456"), 125.46);
});
