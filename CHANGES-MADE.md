# Swish update – unified post and event composer

## Changes in this update
- Removed the separate **Club Admin Tools** card from the Explore sidebar.
- Added a **Normal post / Create campus event** switch inside the existing **What's on your mind?** composer. The event option appears only when the signed-in user has club-admin permissions.
- Moved event creation fields into that composer: club selection (when multiple clubs are managed), title, category, venue, start/end date and time, capacity, registration URL and label, highlights, accent colour, cover image, and description.
- Event creation continues to use the existing `/api/explore/events` endpoint and publishes to Campus Activities / Explore.
- Preserved normal post creation using the existing `/api/posts/create` endpoint with `postType=home`, so regular text/photo posts remain normal feed posts and are not sent to Explore.
- Removed the **Feeling** option from the normal post composer.
- Kept existing event edit/delete controls in Explore and the public club-post feed.

## Validation
- Backend JavaScript syntax check passed for the existing Explore controller.
- ZIP integrity checked after packaging.
- A frontend Vite build and live browser/API test could not be completed in this environment because frontend dependencies were not installed; `npm ci` timed out. Please run `npm install` (or `npm ci`) locally and `npm run build` before testing the app.


## December 30 follow-up updates
- Event cover images in Campus Activities open in a full-screen preview with a close button.
- Club admins can attach a PDF rulebook (up to 10 MB) when creating or editing an event; students can open or download it from the event card.
- The Home composer is hidden until the user clicks + Create post; the feed remains visible from the top.
- The composer attachment control is now a compact + button for images and PDF/DOC/DOCX attachments. Normal posts remain Home-feed posts; only the explicit Create campus event mode publishes to Campus Activities.

## Follow-up fixes (30 Dec 2026)
- Hardened event and post attachment middleware so invalid file types and files over 10 MB return clear JSON 4xx errors instead of a generic request failure.
- Updated Cloudinary raw-file uploads to use unique public IDs that preserve the original document extension (including `.pdf`), improving PDF delivery and download handling.
- Moved the event cover preview into `document.body` via a React portal and raised its stacking order so it sits above the sticky navbar; the close control remains visible.
- Removed the duplicate Create Post trigger above the Home feed. The navbar Create Post button is now the only trigger; the composer stays hidden until it is clicked.
- Event cover images and rulebooks continue to save their Cloudinary secure URLs and public IDs on the Event document; post images and documents save their Cloudinary URLs and public IDs on the Post document.

## Follow-up fixes (30 Dec 2026)
- Reworked post and comment report dialogs as real submit forms; the Submit Report action is explicitly visible and can be clicked even before a reason is selected (the existing validation prompts for a reason).
- Persisted admin report dismissal through PATCH `/api/admin/reports/:id/status`.
- Added admin user detail endpoint GET `/api/admin/users/:id/details`.
- Admin user View now loads and displays the selected account's home/club posts. For club accounts, it also displays events associated with clubs managed by that account, including upcoming/live/past status, venue, date, description, cover and rulebook links.
- Backend JavaScript syntax and touched frontend JSX syntax checks passed. Live MongoDB, Cloudinary and browser interaction testing was not performed.
