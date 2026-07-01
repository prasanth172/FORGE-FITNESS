# FORGE FITNESS — Complete Hosting Guide

This package gives you a **real, working backend** with a database — not a demo.
Member registrations, admin actions, payments, and attendance are now permanently
saved and visible to everyone, not just your own browser.

You will deploy 3 things, in this order:

1. **Database** — MongoDB Atlas (free, stores all your data)
2. **Backend API** — Render (free, runs your Node.js server 24/7)
3. **Frontend Website** — Netlify (free, hosts your HTML site)

Total cost: **₹0/month** on free tiers. Total time: **~30 minutes**.

---

## PART 1 — Create Your Free Database (MongoDB Atlas)

### Step 1.1 — Sign Up
Go to **https://www.mongodb.com/cloud/atlas/register** and sign up (Google login is fastest).

### Step 1.2 — Create a Free Cluster
- Click **"Build a Database"**
- Choose the **FREE / M0** tier
- Pick any cloud provider (AWS is fine) and a region close to India (e.g. Mumbai)
- Click **Create**

### Step 1.3 — Create a Database User
- You'll be prompted to create a username and password — do this now
- **Write down this username and password somewhere safe** — you'll need it in Step 2
- Example: username `forgeadmin`, password `MyStr0ngPass!`

### Step 1.4 — Allow Network Access
- Go to **Network Access** (left sidebar)
- Click **"Add IP Address"**
- Click **"Allow Access from Anywhere"** (`0.0.0.0/0`)
- This is required because Render's servers have changing IPs

### Step 1.5 — Get Your Connection String
- Go to **Database** (left sidebar) → Click **"Connect"** on your cluster
- Choose **"Drivers"**
- Copy the connection string. It looks like:
  ```
  mongodb+srv://forgeadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
  ```
- **Replace `<password>`** with the actual password from Step 1.3
- **Add `forge-fitness`** as the database name right before the `?`, like this:
  ```
  mongodb+srv://forgeadmin:MyStr0ngPass!@cluster0.xxxxx.mongodb.net/forge-fitness?retryWrites=true&w=majority
  ```
- **Save this full string** — this is your `MONGO_URI`

---

## PART 2 — Deploy the Backend API (Render)

### Step 2.1 — Push Backend Code to GitHub
1. Go to **https://github.com** → create a free account if needed
2. Click **"New Repository"** → name it `forge-fitness-backend` → set to **Private** (recommended) → Create
3. On your computer, unzip the `forge-backend.zip` file I gave you
4. Upload all the files into that GitHub repository:
   - Easiest way: on the repo page, click **"uploading an existing file"**, then drag the entire unzipped folder contents in (not the `node_modules` folder — it's already excluded)
   - Commit the files

### Step 2.2 — Sign Up for Render
Go to **https://render.com** → Sign up (GitHub login is easiest — it'll auto-connect your repos)

### Step 2.3 — Create a New Web Service
- Click **"New +"** → **"Web Service"**
- Connect your `forge-fitness-backend` repository
- Fill in:
  - **Name**: `forge-fitness-api`
  - **Region**: pick one close to India (Singapore if available)
  - **Branch**: `main`
  - **Runtime**: `Node`
  - **Build Command**: `npm install`
  - **Start Command**: `npm start`
  - **Instance Type**: **Free**

### Step 2.4 — Add Environment Variables
Scroll down to **"Environment Variables"** and add each of these one by one:

| Key | Value |
|---|---|
| `MONGO_URI` | *(the full connection string from Step 1.5)* |
| `JWT_SECRET` | any long random string, e.g. `forge2025secureKeyXyz789changeme` |
| `JWT_EXPIRE` | `7d` |
| `FRONTEND_URL` | *(leave blank for now — you'll add this after Part 3)* |
| `ADMIN_EMAIL` | `admin@forgefitness.in` *(or your own email)* |
| `ADMIN_PASSWORD` | *(pick a strong password — this is your real admin login)* |
| `ADMIN_NAME` | `Gym Owner` |
| `NODE_ENV` | `production` |

### Step 2.5 — Deploy
Click **"Create Web Service"**. Render will install dependencies and start your server — this takes 2–5 minutes.

Once live, you'll get a URL like:
```
https://forge-fitness-api.onrender.com
```

**Test it**: open `https://forge-fitness-api.onrender.com/api/health` in your browser. You should see:
```json
{"success":true,"message":"Forge Fitness API is running.","timestamp":"..."}
```

✅ Your backend is now live with a real database. The first time it starts, it automatically creates your admin account using the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set above.

> **Note on free tier**: Render's free web services "sleep" after 15 minutes of no traffic and take ~30-50 seconds to wake up on the next request. This is fine for a small gym site. If this matters to you, Render's paid tier ($7/mo) keeps it always-on — or use a free uptime pinger like UptimeRobot to ping `/api/health` every 10 minutes to keep it awake.

---

## PART 3 — Connect & Deploy the Frontend (Netlify)

### Step 3.1 — Update the API URL in Your HTML File
Open `index.html` (the updated frontend I gave you) in any text editor.

Find this line near the top of the `<script>` section:
```javascript
const API_BASE = "https://YOUR-BACKEND-URL.onrender.com/api";
```

Replace it with **your actual Render URL** from Step 2.5:
```javascript
const API_BASE = "https://forge-fitness-api.onrender.com/api";
```

Save the file.

### Step 3.2 — Deploy to Netlify
1. Go to **https://netlify.com** → sign up with Google
2. On the dashboard, **drag and drop** your updated `index.html` file onto the deploy area
3. Netlify gives you a live URL like `https://forge-fitness-abc123.netlify.app`

### Step 3.3 — Allow Your Frontend to Talk to Your Backend (CORS)
Your backend currently only trusts requests from specific URLs. Now that you have your real Netlify URL:

1. Go back to **Render** → your `forge-fitness-api` service → **Environment**
2. Edit the `FRONTEND_URL` variable → set it to your Netlify URL, e.g.:
   ```
   https://forge-fitness-abc123.netlify.app
   ```
3. Click **Save Changes** — Render will automatically redeploy with the new setting

### Step 3.4 — Custom Domain (Optional)
Same as before:
1. Buy a domain (GoDaddy/Namecheap, ~₹800/year)
2. Netlify → **Domain Settings** → **Add custom domain** → follow DNS instructions
3. Update `FRONTEND_URL` on Render to match your new domain

---

## PART 4 — Test Everything End-to-End

1. Open your live Netlify URL
2. Click **"Join Now"** → register a real test account → you should land in a real member dashboard
3. Open the site in an **incognito window** (or on your phone) → click **Admin** → log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in Step 2.4
4. In the admin panel → **All Members** → you should see the test account you just registered
5. Try **Add Member** in admin → refresh the page → the member should persist (this proves the database is working, not just browser memory)

If all of that works, your gym management system is live and functional for real clients.

---

## What's Actually Real Now

| Feature | Status |
|---|---|
| Member registration | ✅ Real account created in MongoDB, password hashed with bcrypt |
| Member login | ✅ Real JWT authentication, persists across devices |
| Admin login | ✅ Separate role-based access, only the seeded admin account works |
| Add/Edit/Delete members | ✅ Writes to real database, visible to all admins |
| Membership expiry tracking | ✅ Calculated server-side from real dates |
| Renew membership | ✅ Creates a real payment record, extends real expiry date |
| Payment history | ✅ Stored per member, pulled from database |
| Attendance / QR check-in | ✅ Backend endpoint ready (`/api/attendance/checkin`) — needs a QR *scanner* device/app pointed at it (see below) |
| Automatic expiry reminders | ✅ Daily cron job creates in-app notifications automatically |
| Email/SMS/WhatsApp reminders | ⚠️ Not wired to a real provider yet — see "Adding Real Notifications" below |
| Contact form | ✅ Real submissions saved, viewable by admin |
| Online payments (UPI/Card) | ⚠️ Marked manually as "Paid" by admin — no real money processing (per your choice) |

---

## Adding QR Attendance Scanning (Next Step, Optional)

The backend already has the endpoint: `POST /api/attendance/checkin` with `{ "memberId": "FF-001" }`.

To make this work physically at your gym entrance, you have two simple options:
1. **Tablet/phone at the front desk**: open a simple webpage with a camera-based QR scanner (e.g. using the `html5-qrcode` JS library) that reads the member's QR code and calls that endpoint.
2. **Manual entry**: admin types the Member ID into a box that calls the same endpoint.

Ask me anytime and I'll build either of these for you.

---

## Adding Real Notifications (Next Step, Optional)

Right now, expiry reminders are created as **in-app notifications** only (visible in the member's dashboard). To also send real **Email**, **SMS**, or **WhatsApp** messages:

- **Email**: sign up for a free tier at **Resend** or **SendGrid**, get an API key, and I can wire it into `config/expiryReminders.js`
- **SMS/WhatsApp**: requires a Twilio or WhatsApp Business API account (paid per message, but cheap)

Just ask and I'll add the integration code — you'll only need to paste in an API key.

---

## Adding Real Online Payments (Next Step, Optional)

You chose manual payment tracking for now. When you're ready for real UPI/Card payments:
- Sign up for **Razorpay** (most common for Indian gyms)
- I'll add a `/api/payments/create-order` endpoint and the checkout integration on the frontend
- Takes about 15–20 minutes once you have a Razorpay account

---

## Local Testing (Before Deploying, Optional)

If you want to test the backend on your own computer first:

```bash
cd forge-backend
npm install
cp .env.example .env
# edit .env and paste in your real MONGO_URI from Part 1
npm run dev
```

Then open `index.html` locally in your browser, but temporarily change:
```javascript
const API_BASE = "http://localhost:5000/api";
```

---

## Troubleshooting

**"Network error" toast appears on the website**
→ Your `API_BASE` URL in `index.html` is wrong, or your backend isn't running. Check `https://your-backend.onrender.com/api/health`.

**Login works but admin panel shows no data**
→ Check that `FRONTEND_URL` on Render exactly matches your Netlify URL (including `https://`, no trailing slash).

**"Not allowed by CORS" error in browser console**
→ Same fix as above — `FRONTEND_URL` mismatch.

**Render says "Application failed to respond"**
→ Check the Render **Logs** tab — usually means `MONGO_URI` is missing or incorrect, or MongoDB Atlas Network Access isn't set to allow all IPs.

**Admin login fails with "Invalid email or password"**
→ Use the exact `ADMIN_EMAIL` you set in Render's environment variables, not "admin".
