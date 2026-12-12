import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core';

export const aboutPage = pgTable('about_page', {
    id: serial('id').primaryKey(),
    // Legacy HTML bio (kept for backwards compatibility)
    bioDescription: text('bio_description'),
    // Plain-text bio: paragraphs separated by a blank line
    bio: text('bio'),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const aboutTools = pgTable('about_tools', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    iconCode: text('icon_code').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
});

export const experiences = pgTable('experiences', {
    id: serial('id').primaryKey(),
    logoUrl: text('logo_url').default(''),
    title: text('title').notNull(),
    company: text('company').notNull(),
    dateStart: text('date_start').notNull(),
    dateEnd: text('date_end').notNull().default('Present'),
    contractType: text('contract_type').notNull(),
    description: text('description'),
    sortOrder: integer('sort_order').notNull().default(0),
});

export const education = pgTable('education', {
    id: serial('id').primaryKey(),
    school: text('school').notNull(),
    degree: text('degree'),
    dateStart: text('date_start'),
    dateEnd: text('date_end'),
    description: text('description'),
    sortOrder: integer('sort_order').notNull().default(0),
});

export const certifications = pgTable('certifications', {
    id: serial('id').primaryKey(),
    logoUrl: text('logo_url').default(''),
    title: text('title').notNull(),
    issuer: text('issuer').notNull(),
    dateStart: text('date_start').notNull(),
    dateEnd: text('date_end').default(''),
    credentialUrl: text('credential_url'),
    sortOrder: integer('sort_order').notNull().default(0),
});

export const galleryImages = pgTable('gallery_images', {
    id: serial('id').primaryKey(),
    imageUrl: text('image_url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
});
