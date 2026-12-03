# HopeBridge

HopeBridge is a donation platform built with the existing React, Express/Node, MongoDB, and Razorpay stack. Donors can browse one chronological feed of approved organization needs and child-support profiles, while orphanages and administrators manage the review workflow.


**#Deployed Application:** https://hopebridge-donation.vercel.app/

## Local setup

Requirements: Node.js 18 or newer, npm, MongoDB, a Gmail account with an app password, Razorpay keys, and Twilio credentials if mobile OTP is enabled.

1. Copy `backend/.env.example` to `backend/.env` and replace every placeholder.
2. Copy `frontend/.env.example` to `frontend/.env` for local development.
3. Install and start the API:

```powershell
cd backend
npm install
npm start
```

4. In a second terminal, install and start React:

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:3000`. The administrator login is `http://localhost:3000/admin`.

## OTP sign-in

- Entering an email address looks up that exact normalized email and sends the six-digit OTP by email.
- Entering a 10-digit mobile number looks up that exact stored number and sends the OTP by SMS.
- OTPs expire after five minutes, can be resent after 30 seconds, and allow five verification attempts.
- Mobile numbers are stored as 10 digits. `SMS_COUNTRY_CODE` defaults to `+91` when sending.

For Gmail, use a Google app password rather than the normal account password. For Twilio, configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and an SMS-capable `TWILIO_PHONE_NUMBER`. Trial Twilio accounts may send only to recipients allowed by that account.

## Administrator account

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` in `backend/.env`, then run:

```powershell
cd backend
npm run seed:admin
```

The seed command never contains or prints a hard-coded password.

## Payment flow

1. The server validates the donor, donation target, amount, and remaining requirement.
2. The server creates and stores a Razorpay order.
3. The browser opens Razorpay Standard Checkout.
4. The server verifies the signature and payment details with Razorpay.
5. Only a captured and verified payment updates totals and history.

Use a matching Razorpay key ID and secret. Use Test Mode while developing and switch both values together for production.

## Deploy to Vercel

Deploy the frontend and API as separate Vercel projects from this repository:

1. Create a frontend project with **Root Directory** `frontend`. It uses Create React App, builds with `npm run build`, and outputs to `build`. The frontend's `vercel.json` sends client-side routes to `index.html` while excluding `/api/*` and `/uploads/*`.
2. Create a backend project with **Root Directory** `backend`. Vercel detects the exported Express app in `server.js` and runs it as a Function. The API routes keep their `/api/...` paths.
3. Create and connect a **public Vercel Blob** store to the backend project, including the `BLOB_READ_WRITE_TOKEN` variable for Production and Preview. New child profile images are stored there instead of on the Function's temporary disk.
4. In the frontend project's Production and Preview environments, set `REACT_APP_API_URL` to the backend project's public origin (without a path or trailing slash), then redeploy. In the backend project, set `CLIENT_URL` to the frontend's public origin; comma-separate any additional allowed origins.

Set the backend environment variables listed in `backend/.env.example` in Vercel, using real production credentials. Vercel supplies `PORT` and `NODE_ENV`; do not set either manually. Configure MongoDB Atlas network access for the backend's Vercel outbound traffic without opening the database to all addresses.

Existing child records that store local filenames in `image` need those files moved into Blob and their database values updated to the resulting public URLs. New uploads use Blob URLs. Vercel Functions also impose a 4.5 MB request-body limit, so an upload close to the application's existing 5 MB file limit may be rejected before Express receives it. Organization needs do not upload or display images.

The API health endpoint is `/api/health`. For local development, the existing `.env` files and local Express/React commands remain unchanged.

## Verification

```powershell
cd frontend
npm run build

cd ..\backend
npm test
```

The frontend automatically clears `node_modules/.cache` before start and build, which prevents stale or locked `.eslintcache` errors.
