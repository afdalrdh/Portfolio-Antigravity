
## Round 5: admin login, header, CTA, How I work

### Admin "Invalid email or password"
The password in the production DB doesn't match the old seed. Reset it yourself (the password is never stored in code):

```bash
cd apps/api
npm run admin:reset                                     # list admin accounts
npm run admin:reset -- admin@admin.com "NewStrongPassword!"   # set a new password (creates the user if missing)
```
It uses DATABASE_URL from your .env, so run it from a machine with that .env.

### Sample Web Development content
Migration v6 adds 3 sample items (Rayakan.my.id, MDFKINGPC, Arsi Karya), but only if the
Web Development category is still empty. Screenshots are in apps/web/public/images/craft/.
Edit or delete them in Admin → Craft.
