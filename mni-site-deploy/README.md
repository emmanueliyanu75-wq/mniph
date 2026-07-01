# Engr. Mohammed Nasara Idris Philanthropist Home — Complete Website

A full-featured educational philanthropy portal with public pages, applicant portal, admin dashboard, Netlify Forms, and Netlify Functions.

---

## Site Architecture

```
mni-site/
├── index.html                        ← Public homepage
├── netlify.toml                      ← Netlify config
├── assets/
│   ├── logo.jpg                      ← Official logo (uploaded)
│   ├── style.css                     ← Global design system
│   ├── app.js                        ← Shared JS (DB, session, utils)
│   └── admin.js                      ← Admin-only JS
│
├── pages/                            ← Public content pages
│   ├── about.html
│   ├── vision-mission.html
│   ├── programs.html
│   ├── eligibility.html
│   ├── required-documents.html
│   ├── success-stories.html
│   ├── news.html
│   ├── gallery.html
│   ├── faq.html
│   ├── partners.html
│   ├── contact.html                  ← Netlify Form
│   └── guidelines.html
│
├── applicant/                        ← Applicant portal (auth-gated)
│   ├── register.html
│   ├── login.html
│   ├── dashboard.html
│   ├── apply.html                    ← Application form
│   ├── status.html                   ← Public status checker
│   ├── profile.html
│   └── print-slip.html
│
├── admin/                            ← Admin dashboard (auth-gated)
│   ├── login.html
│   ├── dashboard.html
│   ├── applications.html             ← Approve / Reject
│   ├── applicants.html
│   ├── programs.html
│   ├── news.html
│   ├── reports.html                  ← Export CSV / PDF
│   ├── messaging.html                ← Bulk SMS / Email
│   ├── admins.html
│   └── settings.html
│
└── netlify/functions/
    ├── portal-status.js
    ├── check-status.js
    ├── send-sms.js
    └── package.json
```

---

## Deploy in 4 Steps

### Step 1 — Upload to Netlify

**Option A — Drag and Drop**
1. Zip the entire `mni-site/` folder.
2. Go to [app.netlify.com](https://app.netlify.com) → Add new site → Deploy manually.
3. Drag the zip onto the upload area.

**Option B — Git (recommended for ongoing updates)**
1. Push the folder to a GitHub repository.
2. In Netlify: Add new site → Import from Git.
3. Set **Build command** to `` (empty) and **Publish directory** to `.`.

---

### Step 2 — Set Environment Variables

In Netlify → Site Settings → Environment Variables:

| Variable             | Value                        | Purpose                                          |
|----------------------|------------------------------|--------------------------------------------------|
| `PORTAL_OPEN`        | `true` or `false`            | Controls application form visibility             |
| `AIRTABLE_API_KEY`   | Your PAT from Airtable       | Status checker — read applications from Airtable |
| `AIRTABLE_BASE_ID`   | `appXXXXXXXXXXXXX`           | Your Airtable base ID                            |
| `AIRTABLE_TABLE`     | `Applications`               | Table name (optional, defaults to Applications)  |
| `TERMII_API_KEY`     | Your Termii key              | SMS notifications (optional)                     |
| `TERMII_SENDER_ID`   | `MNIPH` (or approved ID)     | SMS sender identity (optional)                   |

Trigger a redeploy after adding variables: **Deploys → Trigger deploy**.

---

### Step 3 — Enable Netlify Forms

1. After the first successful deploy, go to **Forms** in your Netlify dashboard.
2. You should see two forms:
   - `jamb-application` — from the applicant apply form (note: the applicant apply form uses client-side localStorage, not Netlify Forms in production — set up a Netlify Form on `apply.html` if needed)
   - `contact` — from the Contact Us page
3. Set up **email notifications** under each form's settings.

---

### Step 4 — Set Up Airtable (for Status Checking)

1. Create a free account at [airtable.com](https://airtable.com).
2. Create a base called `MNI Applications`.
3. Create a table called `Applications` with these fields:

| Field Name     | Field Type          |
|----------------|---------------------|
| Full Name      | Single line text    |
| Email          | Email               |
| Phone          | Phone number        |
| Status         | Single select (Pending, Under Review, Approved, Rejected, Disbursed) |
| Program Type   | Single line text    |
| JAMB Reg No    | Single line text    |
| State          | Single line text    |
| School         | Single line text    |

4. Get your **Base ID** from the URL: `airtable.com/appXXXXXXXXXXXXX/...`
5. Create a **Personal Access Token** at [airtable.com/create/tokens](https://airtable.com/create/tokens) with `data.records:read` scope.

---

## Demo Credentials

| Role      | Email                | Password    |
|-----------|----------------------|-------------|
| Admin     | admin@mniph.org      | Admin@2025  |
| Applicant | fatima@demo.com      | Test@123    |

---

## Key Features

### Public Site
- 14-page public website with full navigation
- Animated hero with live ticker announcements
- 7 programme cards with eligibility details
- Success stories, News, Gallery, FAQ, Partners, Contact
- Netlify Form on Contact Us page

### Applicant Portal
- Account registration and login (sessionStorage-based)
- Multi-step application form with document upload
- Application dashboard with status badges
- Print-ready application acknowledgement slip
- Profile editing with password change
- Public status checker (uses Netlify Function → Airtable in prod; localStorage fallback for demo)

### Admin Dashboard
- KPI overview with visual bar charts
- Review individual applications with Approve/Reject modal and admin notes
- Bulk status updates with CSV export
- Manage applicants with full profile view
- Open/close individual programmes
- Post and pin news announcements
- Bulk SMS/Email (simulated; integrate Termii/Mailchimp for production)
- Generate PDF and CSV reports
- Manage multiple admin accounts
- Portal open/close toggle + site settings

### Storage Architecture
- **Demo mode**: All data stored in `localStorage` via the `DB` helper in `app.js`.
- **Production**: Replace DB operations with Netlify Functions → Airtable/Supabase API calls.
- **Authentication**: `sessionStorage` session object — replace with Netlify Identity or Auth0 for production.

---

## Production Upgrade Path

| Feature                | Demo (Current)    | Production Upgrade                       |
|------------------------|-------------------|------------------------------------------|
| Applicant data storage | localStorage      | Airtable / Supabase / PocketBase         |
| Authentication         | sessionStorage    | Netlify Identity / Auth0 / Supabase Auth |
| File uploads           | Filename only     | Cloudinary / AWS S3 presigned URLs       |
| SMS notifications      | Console log       | Termii / Twilio (function included)      |
| Email notifications    | Simulated         | Mailchimp / Brevo / SendGrid             |
| Application form       | localStorage      | Netlify Forms + Zapier → Airtable        |

---

## Customisation

### Brand Colours
Each HTML file's `:root` block in `style.css` defines all colours. Update once in `style.css`:
```css
:root {
  --navy: #0D2660;  /* Deep navy */
  --blue: #1A4BA8;  /* Royal blue */
  --sky:  #2C7BE5;  /* Sky blue */
  --gold: #D4A017;  /* Gold accent */
}
```

### Opening / Closing the Portal
- **Via env var (recommended):** Set `PORTAL_OPEN=true` or `PORTAL_OPEN=false` in Netlify and redeploy.
- **Via admin dashboard:** Settings → Portal Settings (affects client-side behaviour).

### Adding Programmes
Use Admin → Manage Programs → Add Programme.

### Contact Info
Update `info@mniph.org` and `+234 800 000 0000` in `style.css` footer (search and replace).

---

## Support

For technical issues, contact your web developer.
For application enquiries: info@mniph.org
