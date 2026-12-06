# StudioSpace

StudioSpace lets creators find and book creative workspaces. Hosts can publish studios, set hourly rates, and manage their listings.

[Live website](https://b14-a8-client-ten.vercel.app/) · [Client repository](https://github.com/rrezwan7/B14-A8-Client) · [Server repository](https://github.com/rrezwan7/B14-A8-Server)

## Features

- Explore studios by category and compare photos, hourly rates, locations, and amenities.
- Sign in with email/password or Google and stay signed in when refreshing private pages.
- Publish a studio with a cover photo, guest capacity, security deposit, and equipment details.
- Edit or delete your own listings from My Listings.
- Request a time slot and view its status in My Bookings.
- Cancel pending reservations. The server rejects slots that overlap confirmed bookings and accepts back-to-back bookings.
- Switch between light and dark themes and retain the preference after refresh.

## Examiner access

- Email: test@gmail.com
- Password: Test@123

To test booking, sign in, open Explore Studios, select a listing, and choose **Book Workspace Now**. Request a future slot, then open **My Bookings** to see or cancel the pending reservation.

## Technology

- Client: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Swiper, and Sonner.
- Server: Express, MongoDB Atlas, and Better Auth.
- Integrations: Google OAuth for sign-in and ImgBB for studio photos.
- Hosting: separate Vercel projects for the client and API.