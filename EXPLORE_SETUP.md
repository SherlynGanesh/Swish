# Swish Explore – setup and API notes

The Explore feature is mounted at `/api/explore` and reuses the existing JWT authentication, MongoDB connection, Cloudinary configuration and image upload middleware. No additional environment variables are required.

## Data model

- `Club`: belongs to a college and stores club admins and members.
- `Event`: belongs to a club and college; stores category, venue, start/end dates, cover image, likes and comments.
- `ClubPost`: belongs to a club and college; stores text/image, likes and comments.

All Explore reads are scoped to the authenticated user's college. Events are returned in ascending `startAt` order. The browser filters categories and retains the same ascending timeline.

## Create a club (platform admin)

Use a logged-in platform admin token. `adminIds` is optional; the creating admin is automatically made a club admin and member.

```http
POST http://localhost:5000/api/explore/clubs
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Coding Club",
  "shortName": "CC",
  "description": "The campus coding and development club",
  "adminIds": []
}
```

Copy the returned `club._id` for the event and membership endpoints. To add other club admins, supply their User ObjectIds in `adminIds` when creating the club. Only platform admins can create clubs through this endpoint.

## Publish an event (club admin)

```http
POST http://localhost:5000/api/explore/events
Authorization: Bearer YOUR_TOKEN
Content-Type: multipart/form-data

clubId: CLUB_OBJECT_ID
title: CodeStorm 2027
category: Hackathon
description: Build a campus solution in 24 hours.
venue: Seminar Hall A
startAt: 2027-01-26T09:00:00.000Z
endAt: 2027-01-27T09:00:00.000Z
cover: (optional JPG, PNG or WEBP image, max 5 MB)
```

Allowed category values are `Hackathon`, `Event`, and `Workshop`.

## API endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/explore/clubs` | Logged-in users |
| POST | `/api/explore/clubs` | Platform admin |
| POST / DELETE | `/api/explore/clubs/:clubId/members` | Club admin / platform admin |
| GET | `/api/explore/events?category=Hackathon` | Logged-in users |
| POST | `/api/explore/events` | Club admin / platform admin |
| PATCH / DELETE | `/api/explore/events/:eventId` | Owning club admin / platform admin |
| POST | `/api/explore/events/:eventId/like` | Logged-in users |
| POST | `/api/explore/events/:eventId/comments` | Logged-in users |
| GET | `/api/explore/club-posts` | Logged-in users |
| POST | `/api/explore/clubs/:clubId/posts` | Club admin / platform admin |
| PATCH / DELETE | `/api/explore/club-posts/:postId` | Owning club admin / platform admin |
| POST | `/api/explore/club-posts/:postId/like` | Logged-in users |
| POST | `/api/explore/club-posts/:postId/comments` | Logged-in users |

For membership add/remove, send JSON `{ "userId": "USER_OBJECT_ID" }`. The user must be an active account in the same college. Removing a member does not remove their club-admin permission.

## Run locally

1. Keep the existing backend `.env` on your machine; do not replace it with `.env.example` or commit it.
2. In `Swish-Backend`, run `npm install` once if dependencies are not installed, then `npm run dev`.
3. In `Swish-Frontend`, run `npm install` once if dependencies are not installed, then `npm run dev`.
4. Sign in and open Home. The right sidebar loads the Explore API. Create a club and at least one event before expecting event cards to appear.

The existing `.env.example` remains the template for required environment variables. Do not share your real `.env` file.

## Club / Organization accounts

Registration now includes a **Club / Organization** role. The organization name is used as the account's public name. The registering organization must use an email domain and college name already registered in Swish. After email OTP verification, its account is automatically assigned as an admin of a matching Explore club, so it can publish campus events and club updates from the Home page's Campus Activities panel.

## Publishing richer event cards

Open **Home → Campus Activities → Club admin tools → Create campus event**. Club admins can set:
- Event title, category, description, venue, start and end date/time
- Cover image (JPG, PNG or WEBP, maximum 5 MB)
- Registration URL and custom button label
- Participant limit
- Short highlights (comma-separated)
- Card accent colour

The countdown is calculated live in the browser from the event start/end times. Events remain sorted by their start date/time in ascending order. Registration URLs are restricted to HTTP/HTTPS.
