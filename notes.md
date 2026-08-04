## Recommended Redis Usage

Redis should not be used as primary data store. Useing it for data that's expensive to compute or frequently accessed.

**Cache:**
- Comic details
- Episode details
- Home page
- Trending comics
- Genre lists

**Session / Auth:**
- Refresh token sessions (if desired)
- Blacklisted access tokens after logout

**Rate limiting:**
- Login attempts
- OTP requests
- Comment spam protection

**Background jobs (BullMQ):**
- Send notifications
- Generate thumbnails
- Recalculate rankings
- Clean expired data