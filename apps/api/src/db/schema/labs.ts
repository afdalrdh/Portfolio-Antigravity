import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

// Craft (formerly "Labs") — grouped side work: coded websites, UI explorations, graphic & social media design.
export const craftCategories = pgTable('craft_categories', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    // 'website' = card with screenshot + title/date/platform/link, 'gallery' = image grid
    layout: text('layout').notNull().default('gallery'),
    sortOrder: integer('sort_order').notNull().default(0),
});

export const creations = pgTable('creations', {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    imageUrl: text('image_url').notNull(),
    // Legacy comma-separated labels, now used as free-form tags
    category: text('category').notNull().default(''),
    categoryId: integer('category_id'),
    description: text('description'),
    // Free text so both "Mar 2025" and "2025" work
    workedAt: text('worked_at'),
    // Where it is published: "Vercel", "Instagram", "Behance"…
    publishedOn: text('published_on'),
    url: text('url'),
    // Extra images shown in the popup carousel
    images: jsonb('images').$type<string[]>(),
    isVisible: boolean('is_visible').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
