# Manali Woods BnB — full-stack website

This is a responsive Node.js + Express + PostgreSQL website. The stay enquiry form writes to a PostgreSQL database; the private `/admin` page lists saved enquiries.

## Important accuracy notes
- The current guest rating is a research snapshot, not a guarantee. Recheck before launch.
- Room categories, rates, amenities, policies and exact availability are intentionally not invented.
- Image areas are clearly marked placeholders. Replace them only with property photographs supplied or approved by the hotel.
- The enquiry form is **not** an instant booking or payment system. The hotel must contact the guest and confirm availability/rates.
- Do not publish until the hotel approves the content, contact details, photos and use of its name/branding.

## Run locally
1. Install Node.js 20 or newer.
2. Create a PostgreSQL database.
3. Copy `.env.example` to `.env` and fill in `DATABASE_URL` and a strong `ADMIN_PASSWORD`.
4. Run `npm install`, then `npm start`.
5. Open `http://localhost:3000`. Test the enquiry form.
6. Open `http://localhost:3000/admin` and enter the admin password to view enquiries.

## Deploy
A Render blueprint is included in `render.yaml`. Create a PostgreSQL database (Render or another provider), create a Render web service from this repository, and set:
- `DATABASE_URL` — private database connection string
- `DATABASE_SSL=true` if required by the database provider
- `ADMIN_PASSWORD` — a long, unique secret
- `HOTEL_PHONE=919459239617`

Do not put database credentials or the admin password in frontend code or share them with guests.

## Before sending the live demo to the hotel
1. Add owner-approved exterior, room, bathroom and view photographs.
2. Confirm exact address, phone, room details, policies and rating/review count.
3. Submit a test enquiry and verify it appears in `/admin`.
4. Ask the hotel to test the enquiry form and WhatsApp contact.
