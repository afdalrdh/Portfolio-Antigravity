import { pgTable, serial, jsonb, timestamp } from 'drizzle-orm/pg-core';

// Single-row, schemaless settings so new editable fields never need a migration.
export const siteSettings = pgTable('site_settings', {
    id: serial('id').primaryKey(),
    data: jsonb('data').$type<Record<string, any>>().notNull().default({}),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
