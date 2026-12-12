/**
 * Reset (or create) the CMS admin login.
 *
 *   cd apps/api
 *   npm run admin:reset -- you@example.com "a-new-strong-password"
 *
 * Run it without arguments to only list the existing admin accounts.
 * Uses the same database connection as the API (DATABASE_URL / apps/api/.env).
 */
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { user, account } from '../db/schema/auth.js';

async function main() {
    const [email, password] = process.argv.slice(2);

    const users = await db.select({ id: user.id, email: user.email, name: user.name }).from(user);
    console.log('\nAdmin accounts in the database:');
    if (users.length === 0) console.log('  (none)');
    for (const u of users) console.log(`  • ${u.email}${u.name ? ` (${u.name})` : ''}`);

    if (!email || !password) {
        console.log('\nTo set a new password:  npm run admin:reset -- <email> "<new password>"\n');
        process.exit(0);
    }
    if (password.length < 8) throw new Error('Use a password of at least 8 characters.');

    const hash = await hashPassword(password);
    let [existing] = await db.select().from(user).where(eq(user.email, email.toLowerCase())).limit(1);

    if (!existing) {
        const id = randomUUID();
        await db.insert(user).values({ id, name: 'Admin', email: email.toLowerCase(), emailVerified: true, createdAt: new Date(), updatedAt: new Date() } as any);
        [existing] = await db.select().from(user).where(eq(user.id, id)).limit(1);
        console.log(`\nCreated admin user ${email}`);
    }

    const [cred] = await db.select().from(account).where(and(eq(account.userId, existing.id), eq(account.providerId, 'credential'))).limit(1);
    if (cred) {
        await db.update(account).set({ password: hash, updatedAt: new Date() } as any).where(eq(account.id, cred.id));
    } else {
        await db.insert(account).values({ id: randomUUID(), accountId: existing.id, providerId: 'credential', userId: existing.id, password: hash, createdAt: new Date(), updatedAt: new Date() } as any);
    }
    console.log(`\n✓ Password updated for ${email}. You can now sign in at /admin/login.\n`);
    process.exit(0);
}

main().catch((err) => {
    console.error('\n✗', err?.message || err);
    process.exit(1);
});
