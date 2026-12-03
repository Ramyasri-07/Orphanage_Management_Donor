const test = require("node:test");
const assert = require("node:assert/strict");

const { sendOtpSms } = require("../services/notificationService");

test("mobile OTP is sent to the normalized Indian number through Twilio", async (context) => {
    const originalFetch = global.fetch;
    const originalEnvironment = {
        sid: process.env.TWILIO_ACCOUNT_SID,
        token: process.env.TWILIO_AUTH_TOKEN,
        from: process.env.TWILIO_PHONE_NUMBER,
        country: process.env.SMS_COUNTRY_CODE
    };

    context.after(() => {
        global.fetch = originalFetch;
        const restore = (name, value) => {
            if (value === undefined) delete process.env[name];
            else process.env[name] = value;
        };
        restore("TWILIO_ACCOUNT_SID", originalEnvironment.sid);
        restore("TWILIO_AUTH_TOKEN", originalEnvironment.token);
        restore("TWILIO_PHONE_NUMBER", originalEnvironment.from);
        restore("SMS_COUNTRY_CODE", originalEnvironment.country);
    });

    process.env.TWILIO_ACCOUNT_SID = "AC_test_account";
    process.env.TWILIO_AUTH_TOKEN = "test_token";
    process.env.TWILIO_PHONE_NUMBER = "+15005550006";
    process.env.SMS_COUNTRY_CODE = "+91";

    let request;
    global.fetch = async (url, options) => {
        request = { url, options };
        return { ok: true };
    };

    await sendOtpSms({
        phone: "9876543210",
        otp: "123456",
        accountLabel: "donor"
    });

    assert.match(request.url, /AC_test_account\/Messages\.json$/);
    assert.equal(request.options.method, "POST");
    assert.equal(request.options.body.get("To"), "+919876543210");
    assert.equal(request.options.body.get("From"), "+15005550006");
    assert.match(request.options.body.get("Body"), /123456/);
});
