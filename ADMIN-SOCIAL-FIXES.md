# Swish Admin and Social Fixes

## Changes included

1. **Reports**
   - Report creation resolves the reporter and content owner's college from MongoDB and stores the report against the content owner's college after verifying both accounts belong to the same college.
   - Admin report retrieval also includes legacy reports that can be associated with the college through the reporter or reported user, even if an older record has no `college` field.
   - The overview open-report count includes both pending and reviewed reports, matching the dashboard's open status mapping.

2. **Admin users and overview**
   - Students, faculty, and club/organization accounts are included in Users.
   - Overview has a Clubs / Organizations count and Total users includes students + faculty + clubs/organizations.
   - Per-user post counts are computed by the backend from home posts and club posts.
   - The admin Posts view includes club posts as well as home-feed posts.
   - Club/organization accounts can be blocked, unblocked, and removed through the existing admin controls.

3. **Suggested for You**
   - Suggestions are available to all authenticated roles.
   - Suggestions can include students, faculty, and club/organization accounts from the same college.
   - Accounts the current user already follows and the current user themselves are excluded.
   - Suggestion rows show the correct account name, role label, and @username.

4. **Mandatory @username**
   - Registration now requires a username beginning with `@` for every role.
   - The backend validates the format and uniqueness.
   - Profile updates enforce the same rule.
   - Existing accounts missing a valid @username receive a stable generated handle the next time `/api/auth/me` is requested or the user is saved.

5. **Admin Home profile card**
   - Admin accounts show `Admin` under their name and do not show the student/faculty bio placeholder.

## Setup

- Keep your own local `.env` file. It is intentionally not included in this ZIP.
- Use `Swish-Backend/.env.example` as the template if needed.
- Restart the backend after replacing the project files.
- Run the frontend and backend using their existing package scripts.

## Validation

- All backend JavaScript files passed `node --check`.
- All 22 frontend JSX/TSX files passed syntax transpilation checks.
- A full Vite production build was not run because frontend dependency installation did not complete in the available environment.
- Live MongoDB, browser, email, and Cloudinary integration tests were not run.
