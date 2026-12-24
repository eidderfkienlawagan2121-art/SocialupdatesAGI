# Atlantic Connect — Atlantic Grains Inc. internal social network

Status: **Step 5 of 6 — dashboards, user management, activity logs, settings and the green theme.** Final tests and hardening follow.

## Setup (after step 1 is working)
```powershell
npm install
npm run dev
```
Open http://localhost:3000 — you will be sent to the login page.

## Demo accounts (development only)
| Role | Email | Password |
|---|---|---|
| Developer | developer@atlanticgrains.com | `Dev@Atlantic2026!` |
| Admin | admin@atlanticgrains.com | `Admin@Atlantic2026!` |
| Employee | employee@atlanticgrains.com | `Emp@Atlantic2026!` |

Each demo account must set a new password on first login. After you change it, the password above no longer works.
To restore the original demo accounts (this erases ALL data): `npx prisma migrate reset`.

## What step 2 includes
- Login / logout, no public registration
- Passwords hashed with Argon2id; 5 failed attempts lock the account for 15 minutes
- Server-side sessions: random 256-bit token in an httpOnly, SameSite=Lax cookie (Secure in production); only a SHA-256 hash is stored in the database; 7-day expiry
- Deactivated accounts and expired sessions are rejected on every request, not only at login
- Forced password change for flagged accounts; changing a password signs out the other devices
- `can(user, action, resource)` in `src/lib/permissions.ts` is the single source of truth for permissions
- `requirePermission(action)` in `src/lib/guards.ts` is what every protected API route (steps 3+) calls first
- Origin check on state-changing requests, security headers, Zod validation, activity log entries for auth events

`SESSION_SECRET` in `.env` is not used by this session design (tokens are random and stored hashed), so you can ignore it.

## Manual test checklist
1. Open `/home` while signed out → redirected to `/login`.
2. Sign in as each role → forced to `/change-password` → after saving, `/access` lists what that role can do (Developer: all Yes; Admin: no user management, no system settings, no editing others' posts; Employee: view, create posts that need approval, edit or delete own posts, comment).
3. Enter a wrong password 5 times → "Too many failed attempts".
4. In `npm run db:studio`, set a user's `isActive` to false → their next page load sends them to `/login`, and signing in shows "account is deactivated".
5. Sign out → `/home` redirects to `/login`.
6. In Prisma Studio, `activity_logs` shows `auth.login`, `auth.login_failed`, `auth.password_changed`, `auth.logout`.

## What step 3A adds
- `/home` is now the news feed: left sidebar (feed, announcements, updates, categories), centre feed with composer, right column (pinned announcements, upcoming events, recent updates). The old role checklist moved to `/access`.
- Posts, announcements and updates with categories (General, HR, Operations, Events, Reminders, Emergency). Developer and Admin can create all three. Employees can submit regular posts only, which wait for approval.
- Photo and video upload: JPG, PNG, GIF, WebP (up to 8 MB) and MP4, WebM (up to 50 MB), max 4 files per post. The real file type is checked from the file's bytes, files get random names and are stored in `storage/uploads` (outside `public`), and are served only to signed-in users through `/api/media/:id`.
- Edit and delete follow `can()`: Developer any post, Admin and Employee own posts only. Delete is a soft delete and removes the uploaded files.
- Every action is checked on the server in the API routes, not only hidden in the UI.

### Manual test checklist (3A)
1. Developer: publish a plain post, an announcement (needs a title) and an update; attach a photo and a short MP4.
2. Filter by category and by Announcements / Updates in the sidebar.
3. Admin: publish a post; open Edit/Delete on a Developer's post. The menu must not show for it, and `PATCH/DELETE /api/posts/:id` must return 403.
4. Employee: the composer says "Submit for approval" and has no post type choice; the Edit/Delete menu shows only on own posts.
5. Try to upload a renamed `.exe` as `.png` (rejected) and a 60 MB video (rejected).
6. Signed out, open a media URL such as `/api/media/xxxx`: 401. Delete a post: its media URL returns 404.
7. Load more: publish 11+ posts and press "Load more".

## What step 3B adds
- Comments: everyone can read and write them. Developer and Admin can delete any comment (soft delete, kept for moderation). Click the "💬 N comments" button on a post to open them.
- Pinning: Developer and Admin can pin or unpin an **announcement** from the post's ••• menu. Pinned announcements appear in a Pinned section at the top of the unfiltered feed and in the right column.
- New API routes: `GET/POST /api/posts/:id/comments`, `DELETE /api/comments/:id`, `POST /api/posts/:id/pin`. Each calls `requirePermission()` first.

### Manual test checklist (3B)
1. Developer: open a post's comments, write a comment, delete it. The count updates.
2. Admin: comment on a post and delete someone else's comment (allowed).
3. Employee: open comments on an approved post and write one. There is no Delete button, and `DELETE /api/comments/:id` returns 403.
4. Developer: pin an announcement via ••• then "Pin to top". It moves to the Pinned section and shows in the right column. Unpin it and it returns to the normal feed.
5. Try to pin a normal post: no Pin option appears (announcements only).
6. In Prisma Studio, `activity_logs` shows `comment.create`, `comment.delete`, `post.pin`, `post.unpin`.

## Post approval, department posts and likes
- Employee posts are saved as pending, except posts visible only to their own department, which publish right away. Admins and Developers are notified and approve or reject them on `/approvals`, with an optional reason.
- When an Employee edits a post, it goes back to pending and is unpinned, unless only their own department can see it.
- A post can be visible to everyone or to one or more departments. Employees can choose any departments; if the choice includes a department other than their own, the post needs approval.
- Every signed-in user can like an approved post they can see.

### Manual test checklist
1. Employee: submit a post. It shows "Pending approval" to the author and does not appear in other Employees' feeds.
2. Admin: reject it with a reason. The Employee is notified and sees the reason.
3. Employee: edit the rejected post. It becomes pending again. Admin approves it and it appears in the feed.
4. Developer: publish a post visible only to HR. The demo Employee (Operations) must not see it.

## What step 4 adds
- **Events** (`/events`): Developer and Admin can create events (title, start, optional end, location, description). Developer can edit or delete any event; Admin only their own. Everyone can view. Events that are still running count as upcoming, finished ones move to "Past events". The right column of the feed links here.
- **Notifications**: the bell in the header shows the unread count (checked again every minute) and a list of the latest 30. Everyone except the author is notified when an announcement or update is published, when an update/announcement is marked Important, when an announcement is pinned, and when an event is created. Plain posts do not notify. Clicking a notification marks it read and opens the post or the events page. "Mark all as read" is available. People only ever see their own notifications.
- **Profiles** (`/people`, `/people/:id`): searchable directory (name, position, department) and a profile page with department, role, recent posts, and email + employee ID. Under "My profile" you can hide your email and employee ID from other employees. Admins, Developers and you still see them.
- **Full post page** (`/posts/:id`): the "View Full Post" link on each post, with the comments already open.
- The sidebar now lives in the shared layout, so it is on every page; on small screens a row of links replaces it.
- Profile pictures: everyone can change or remove their own on My profile (JPG, PNG, GIF or WebP, up to 2 MB); initials show when there is none. Not included in step 4: editing someone's name, position or role. Those come with user management in step 5.

### Manual test checklist (4)
1. Developer: create an event for tomorrow. It appears under Upcoming and in the feed's right column.
2. Employee: the event is visible but there is no "New event" form and no Edit/Delete. The bell shows a number.
3. Employee: open the bell, click the notification (opens the events page, the badge drops by one). Try "Mark all as read".
4. Developer: publish an announcement, then pin it. Employee gets two notifications. Publish an Important update: its notification is flagged "Important".
5. Admin: edit an event created by Admin (allowed); an event created by Developer shows no Edit/Delete for Admin, and `PATCH /api/events/:id` returns 403.
6. Employee: People → open the Developer's profile. Then, as the Developer, tick "Hide my email and employee ID" on My profile; as the Employee, the Developer's email is now hidden; as Admin it is still visible.
7. Delete an announcement that has notifications: its notifications disappear from the bell.

## What step 5 adds

- **Green theme.** New palette (forest green header and sidebar, lime accents, soft mint background) across every page, including login.
- **Dashboard** (`/dashboard`, Admin and Developer): totals, posts in the last 7 days, latest posts and comments. Developers also see system health (live sessions, sign-ins, failed sign-ins and locked accounts in the last 24 hours) and recent activity.
- **User management** (`/users`, Developer only): create accounts with a one-time temporary password, edit name, position, department and role, deactivate or reactivate, unlock, and reset passwords. Role changes and deactivation sign the person out immediately. You cannot change or deactivate yourself, and the last active Developer cannot be removed.
- **Activity logs** (`/logs`, Developer only): filter by area (sign-in, posts, comments, events, accounts) or search by person. Passwords are never logged.
- **Settings** (`/settings`, Developer only): security and upload limits for reference, data counts, and a button to clear expired sessions.
- No new package and no database migration.

### Manual test checklist (5)

1. Developer: open Users, Add user (role Employee). Copy the temporary password, sign in as that user in a private window, and confirm you are asked to change the password.
2. Developer: Edit that user and change the role to Admin. The user is signed out; after signing in again, a Dashboard link appears.
3. Developer: Reset password for that user, then Deactivate. Sign-in must now fail.
4. Developer: try to deactivate your own account. It must be refused.
5. Admin: Dashboard opens. Users, Activity logs and Settings must redirect to the feed, and `/api/users` must return 403.
6. Employee: no Management section in the sidebar; `/dashboard` redirects to the feed.
7. Developer: Activity logs show the account actions above. Try the filters and the search box.

## Build order
1. Data layer ✔
2. Auth, sessions, RBAC ✔
3. Posts, media upload, comments, pinning, feed UI ✔
4. Events, notifications, profiles ✔
5. Admin and developer dashboards, user management, activity logs ← next
6. Permission tests per role, final README
