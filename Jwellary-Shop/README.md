# JewelZip Jewellery Store

The existing JewelZip storefront design, green-and-gold palette, hero video and image assets are retained. Added shopping pages and a Node/Express API.

## Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to the backend URL and `VITE_GOOGLE_CLIENT_ID` to a Google OAuth Web Client ID.

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Configure `MONGO_URI`, a long random `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`. Use Razorpay test keys while developing. Add `http://localhost:5173` as an authorized JavaScript origin in Google Cloud Console and configure the same Google Client ID in both environment files.

## Added features

- Email/password signup and login with bcrypt password hashing and JWT responses.
- Google Identity Services sign-in, verified on the backend.
- Category-based collection listing, product search, sorting and product details.
- Wishlist and cart saved in the browser, including quantity controls.
- Checkout address and Razorpay order creation/payment signature verification.
- Account and local order history; verified orders are also stored in MongoDB when configured.

## Important before production

The displayed catalogue is generated from the project's current local image assets and sample prices. Before accepting real payments, move product catalogue/prices to the database and calculate the payable amount on the server from trusted product IDs and stock. Add authenticated order APIs, inventory reservation, shipping/tax rules, webhook reconciliation, rate limiting, validation, HTTPS, and production secrets. Never commit `.env` files or Razorpay secret keys. Payment requires valid Razorpay credentials; Google sign-in requires a configured OAuth client ID.
