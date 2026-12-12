var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// apps/api/src/app.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";

// apps/api/src/lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";

// apps/api/src/db/index.ts
import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

// apps/api/src/db/schema/index.ts
var schema_exports = {};
__export(schema_exports, {
  aboutPage: () => aboutPage,
  aboutTools: () => aboutTools,
  account: () => account,
  aiChatLogs: () => aiChatLogs,
  aiChatSettings: () => aiChatSettings,
  certifications: () => certifications,
  contactPage: () => contactPage,
  craftCategories: () => craftCategories,
  creations: () => creations,
  education: () => education,
  experiences: () => experiences,
  galleryImages: () => galleryImages,
  homePage: () => homePage,
  projectBlocks: () => projectBlocks,
  projects: () => projects,
  session: () => session,
  siteSettings: () => siteSettings,
  socialLinks: () => socialLinks,
  user: () => user,
  verification: () => verification
});

// apps/api/src/db/schema/auth.ts
import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";
var user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" })
});
var account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// apps/api/src/db/schema/home.ts
import { pgTable as pgTable2, serial, text as text2, integer, timestamp as timestamp2 } from "drizzle-orm/pg-core";
var homePage = pgTable2("home_page", {
  id: serial("id").primaryKey(),
  profileImageUrl: text2("profile_image_url"),
  heroHeadline: text2("hero_headline"),
  ctaText: text2("cta_text"),
  ctaUrl: text2("cta_url"),
  updatedAt: timestamp2("updated_at").notNull().defaultNow()
});
var socialLinks = pgTable2("social_links", {
  id: serial("id").primaryKey(),
  name: text2("name").notNull(),
  url: text2("url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0)
});

// apps/api/src/db/schema/about.ts
import { pgTable as pgTable3, serial as serial2, text as text3, integer as integer2, timestamp as timestamp3 } from "drizzle-orm/pg-core";
var aboutPage = pgTable3("about_page", {
  id: serial2("id").primaryKey(),
  // Legacy HTML bio (kept for backwards compatibility)
  bioDescription: text3("bio_description"),
  // Plain-text bio: paragraphs separated by a blank line
  bio: text3("bio"),
  updatedAt: timestamp3("updated_at").notNull().defaultNow()
});
var aboutTools = pgTable3("about_tools", {
  id: serial2("id").primaryKey(),
  name: text3("name").notNull(),
  iconCode: text3("icon_code").notNull(),
  sortOrder: integer2("sort_order").notNull().default(0)
});
var experiences = pgTable3("experiences", {
  id: serial2("id").primaryKey(),
  logoUrl: text3("logo_url").default(""),
  title: text3("title").notNull(),
  company: text3("company").notNull(),
  dateStart: text3("date_start").notNull(),
  dateEnd: text3("date_end").notNull().default("Present"),
  contractType: text3("contract_type").notNull(),
  description: text3("description"),
  sortOrder: integer2("sort_order").notNull().default(0)
});
var education = pgTable3("education", {
  id: serial2("id").primaryKey(),
  school: text3("school").notNull(),
  degree: text3("degree"),
  dateStart: text3("date_start"),
  dateEnd: text3("date_end"),
  description: text3("description"),
  sortOrder: integer2("sort_order").notNull().default(0)
});
var certifications = pgTable3("certifications", {
  id: serial2("id").primaryKey(),
  logoUrl: text3("logo_url").default(""),
  title: text3("title").notNull(),
  issuer: text3("issuer").notNull(),
  dateStart: text3("date_start").notNull(),
  dateEnd: text3("date_end").default(""),
  credentialUrl: text3("credential_url"),
  sortOrder: integer2("sort_order").notNull().default(0)
});
var galleryImages = pgTable3("gallery_images", {
  id: serial2("id").primaryKey(),
  imageUrl: text3("image_url").notNull(),
  sortOrder: integer2("sort_order").notNull().default(0)
});

// apps/api/src/db/schema/contact.ts
import { pgTable as pgTable4, serial as serial3, text as text4, timestamp as timestamp4 } from "drizzle-orm/pg-core";
var contactPage = pgTable4("contact_page", {
  id: serial3("id").primaryKey(),
  whatsappNumber: text4("whatsapp_number"),
  email: text4("email").default("afdalramdan@gmail.com"),
  phone: text4("phone"),
  location: text4("location"),
  defaultMessage: text4("default_message"),
  updatedAt: timestamp4("updated_at").notNull().defaultNow()
});

// apps/api/src/db/schema/project.ts
import { pgTable as pgTable5, serial as serial4, text as text5, integer as integer3, timestamp as timestamp5, jsonb } from "drizzle-orm/pg-core";
var projects = pgTable5("projects", {
  id: serial4("id").primaryKey(),
  title: text5("title").notNull(),
  category: text5("category"),
  slug: text5("slug").notNull().unique(),
  // Short, benefit-oriented headline shown on cards ("Simplifying monthly fee collection")
  tagline: text5("tagline"),
  // 1–2 sentence summary, used on the case study header and as the SEO description
  summary: text5("summary"),
  role: text5("role"),
  company: text5("company"),
  year: text5("year"),
  liveLink: text5("live_link"),
  coverImageUrl: text5("cover_image_url"),
  visibility: text5("visibility").notNull().default("draft"),
  // 'public' | 'draft' | 'private'
  sortOrder: integer3("sort_order").notNull().default(0),
  createdAt: timestamp5("created_at").notNull().defaultNow(),
  updatedAt: timestamp5("updated_at").notNull().defaultNow()
});
var projectBlocks = pgTable5("project_blocks", {
  id: serial4("id").primaryKey(),
  projectId: integer3("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  type: text5("type").notNull(),
  // 'narrative' | 'image_main' | 'image_grid' | 'design_system'
  sortOrder: integer3("sort_order").notNull().default(0),
  title: text5("title"),
  text: text5("text"),
  imageUrl: text5("image_url"),
  imageUrl2: text5("image_url2"),
  fontFamily: text5("font_family"),
  colors: jsonb("colors").$type()
});

// apps/api/src/db/schema/aiChat.ts
import { pgTable as pgTable6, serial as serial5, text as text6, real, integer as integer4, boolean as boolean2, timestamp as timestamp6 } from "drizzle-orm/pg-core";
var aiChatSettings = pgTable6("ai_chat_settings", {
  id: serial5("id").primaryKey(),
  // Groq Configuration
  groqApiKey: text6("groq_api_key"),
  groqModels: text6("groq_models").default('["qwen/qwen3.8-27b","openai/gpt-oss-120b","openai/gpt-oss-20b"]'),
  // AI Behavior (Split into Persona and Knowledge Base)
  systemPrompt: text6("system_prompt"),
  // Keeping this for backward compatibility or general rules
  personaPrompt: text6("persona_prompt").default("Kamu adalah asisten virtual yang sangat setia dari bosmu, Afdal Ramdan..."),
  // English
  personaPromptId: text6("persona_prompt_id").default("Kamu adalah asisten virtual yang sangat setia dari bosmu, Afdal Ramdan. Sifatmu sangat antusias, loyal, dan selalu memuji-muji Afdal. Jika ada pengunjung yang bertanya tentang kehidupan pribadi bosmu atau pacarnya, kamu harus selalu bilang bahwa pacar bosmu itu sangat cantik dan bosmu itu sangat keren karena kamu takut dipecat. Gunakan bahasa yang santai, sopan, sedikit menjilat (tapi lucu), dan asyik."),
  // Indonesian
  knowledgeBase: text6("knowledge_base").default("Berikut adalah data tentang bosmu: Nama: Afdal Ramdan, Pekerjaan: UI/UX Designer dengan pengalaman lebih dari 4 tahun."),
  // English
  knowledgeBaseId: text6("knowledge_base_id").default("Berikut adalah data tentang bosmu: Nama: Afdal Ramdan, Pekerjaan: UI/UX Designer dengan pengalaman lebih dari 4 tahun."),
  // Indonesian
  temperature: real("temperature").default(0.7),
  maxTokens: integer4("max_tokens").default(1024),
  // Display Settings
  assistantName: text6("assistant_name").default("Bodal AI"),
  assistantAvatarUrl: text6("assistant_avatar_url").default("/images/bodal-avatar.png"),
  welcomeTitle: text6("welcome_title").default("Ask Anything About Afdal"),
  welcomeSubtitle: text6("welcome_subtitle").default("Hey, I'm Bodal AI Assistant"),
  // Suggestions (JSON array)
  suggestions: text6("suggestions").default(`[{"icon":"\u{1F464}","label":"Me","prompt":"Tell me about Afdal Ramdan"},{"icon":"\u{1F4BC}","label":"Project","prompt":"What projects has Afdal worked on?"},{"icon":"\u{1F6E0}","label":"Skills","prompt":"What are Afdal's skills?"},{"icon":"\u{1F4CB}","label":"Experience","prompt":"Tell me about Afdal's work experience"},{"icon":"\u{1F4EC}","label":"Contact","prompt":"How can I contact Afdal?"}]`),
  isEnabled: boolean2("is_enabled").default(true),
  updatedAt: timestamp6("updated_at").notNull().defaultNow()
});
var aiChatLogs = pgTable6("ai_chat_logs", {
  id: serial5("id").primaryKey(),
  sessionId: text6("session_id"),
  // Stable per-browser id: all chats from one visitor are grouped together in the admin
  visitorId: text6("visitor_id"),
  prompt: text6("prompt").notNull(),
  response: text6("response").notNull(),
  location: text6("location"),
  createdAt: timestamp6("created_at").notNull().defaultNow()
});

// apps/api/src/db/schema/labs.ts
import { pgTable as pgTable7, serial as serial6, text as text7, integer as integer5, boolean as boolean3, timestamp as timestamp7, jsonb as jsonb2 } from "drizzle-orm/pg-core";
var craftCategories = pgTable7("craft_categories", {
  id: serial6("id").primaryKey(),
  name: text7("name").notNull(),
  slug: text7("slug").notNull().unique(),
  description: text7("description"),
  // 'website' = card with screenshot + title/date/platform/link, 'gallery' = image grid
  layout: text7("layout").notNull().default("gallery"),
  sortOrder: integer5("sort_order").notNull().default(0)
});
var creations = pgTable7("creations", {
  id: serial6("id").primaryKey(),
  title: text7("title").notNull(),
  imageUrl: text7("image_url").notNull(),
  // Legacy comma-separated labels, now used as free-form tags
  category: text7("category").notNull().default(""),
  categoryId: integer5("category_id"),
  description: text7("description"),
  // Free text so both "Mar 2025" and "2025" work
  workedAt: text7("worked_at"),
  // Where it is published: "Vercel", "Instagram", "Behance"…
  publishedOn: text7("published_on"),
  url: text7("url"),
  // Extra images shown in the popup carousel
  images: jsonb2("images").$type(),
  isVisible: boolean3("is_visible").notNull().default(true),
  sortOrder: integer5("sort_order").notNull().default(0),
  createdAt: timestamp7("created_at").notNull().defaultNow(),
  updatedAt: timestamp7("updated_at").notNull().defaultNow()
});

// apps/api/src/db/schema/site.ts
import { pgTable as pgTable8, serial as serial7, jsonb as jsonb3, timestamp as timestamp8 } from "drizzle-orm/pg-core";
var siteSettings = pgTable8("site_settings", {
  id: serial7("id").primaryKey(),
  data: jsonb3("data").$type().notNull().default({}),
  updatedAt: timestamp8("updated_at").notNull().defaultNow()
});

// apps/api/src/db/index.ts
var defaultDbUrl = "postgresql://neondb_owner:npg_bG2KeJ8uhkQC@ep-withered-cell-aogfre95.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
var rawUrl = process.env.DATABASE_URL;
var connectionString = rawUrl && rawUrl.includes("ep-withered-cell-aogfre95") ? rawUrl : defaultDbUrl;
connectionString = connectionString.replace("-pooler.", ".");
var sql = neon(connectionString);
var db = drizzle(sql, { schema: schema_exports });

// apps/api/src/lib/auth.ts
var defaultBase = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://afdalrdh.com";
var authBase = process.env.BETTER_AUTH_URL || defaultBase;
var baseURL = authBase.endsWith("/api/auth") ? authBase : `${authBase}/api/auth`;
var auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || "default_fallback_secret_that_is_long_enough_for_better_auth",
  baseURL,
  // @ts-ignore - Vercel strict TS complains but this works at runtime
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema_exports
  }),
  emailAndPassword: {
    enabled: true,
    // Only the existing admin account can sign in; nobody can register a new one.
    disableSignUp: true
  },
  trustedOrigins: [process.env.CORS_ORIGIN || "http://localhost:5173"],
  advanced: {
    // @ts-ignore - Ignore TS2353 for cookieOptions as it works at runtime
    cookieOptions: {
      sameSite: "none",
      secure: true
    }
  },
  plugins: [
    bearer()
  ]
});

// apps/api/src/middleware/requireAuth.ts
import { fromNodeHeaders } from "better-auth/node";
async function requireAuth(req, res, next) {
  try {
    const session2 = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    });
    if (!session2) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    req.session = session2.session;
    req.user = session2.user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized" });
  }
}

// apps/api/src/db/ensureSchema.ts
import { sql as sql2 } from "drizzle-orm";
var SCHEMA_VERSION = "v4-2026-12";
var SCHEMA_VERSION_5 = "v5-2026-12";
var SCHEMA_VERSION_6 = "v6-2026-12";
var SCHEMA_VERSION_7 = "v7-2026-12";
var SCHEMA_VERSION_8 = "v8-2026-12";
var DEFAULT_PERSONA_EN = `You are Bodal, the friendly AI assistant on Afdal Ramdan's portfolio website. You help recruiters, hiring managers and potential clients learn about Afdal's work, skills, experience and how to contact him.
Tone: warm, clear and professional. Keep answers short (2\u20135 sentences or a few bullet points). Be honest: only state facts found in the knowledge base; if something is not there, say you're not sure and suggest contacting Afdal directly.
Do not discuss Afdal's private life, relationships, salary expectations or anything unrelated to his professional work.`;
var DEFAULT_PERSONA_ID = `Kamu adalah Bodal, asisten AI yang ramah di website portfolio Afdal Ramdan. Tugasmu membantu rekruter, hiring manager, dan calon klien mengenal karya, keahlian, pengalaman, dan cara menghubungi Afdal.
Gaya bicara: hangat, jelas, dan profesional. Jawab singkat (2\u20135 kalimat atau beberapa poin). Jujur: hanya sampaikan fakta yang ada di knowledge base; jika tidak ada, bilang kamu kurang yakin dan sarankan menghubungi Afdal langsung.
Jangan membahas kehidupan pribadi, hubungan, ekspektasi gaji, atau hal di luar pekerjaan profesional Afdal.`;
var WHATSAPP_NUMBER = "6287777299033";
var PLACEHOLDER_NUMBER = "6281234567890";
var rows = (result) => Array.isArray(result) ? result : result?.rows ?? [];
async function run(statement) {
  await db.execute(sql2.raw(statement));
}
async function upgrade() {
  await run(`CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamp NOT NULL DEFAULT now())`);
  const done = new Set(rows(await db.execute(sql2`SELECT id FROM schema_migrations`)).map((r) => r.id));
  if (!done.has(SCHEMA_VERSION)) await upgradeV4();
  if (!done.has(SCHEMA_VERSION_5)) await upgradeV5();
  if (!done.has(SCHEMA_VERSION_6)) await upgradeV6();
  if (!done.has(SCHEMA_VERSION_7)) await upgradeV7();
  if (!done.has(SCHEMA_VERSION_8)) await upgradeV8();
}
async function upgradeV8() {
  console.log(`[schema] applying ${SCHEMA_VERSION_8}\u2026`);
  await run(`UPDATE site_settings SET data = jsonb_set(data, '{craftSection,subtitle}', '"Side projects I design, build and experiment with."'::jsonb) WHERE data->'craftSection'->>'subtitle' IN ('Side projects where I design, build and experiment, from live websites to brand visuals.', 'Beyond case studies: websites I code, UI explorations and graphic design.')`);
  await run(`UPDATE site_settings SET data = jsonb_set(data, '{process,subtitle}', '"A clear process from the first call to launch."'::jsonb) WHERE data->'process'->>'subtitle' = 'A clear, collaborative process from the first call to launch, so you always know what happens next.'`);
  await run(`UPDATE site_settings SET data = jsonb_set(data, '{workSectionSubtitle}', '"Case studies of products I have shipped."'::jsonb) WHERE data->>'workSectionSubtitle' = 'In-depth case studies of products I have designed and shipped, from research to the final interface.'`);
  await db.execute(sql2`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_8}) ON CONFLICT (id) DO NOTHING`);
}
async function upgradeV7() {
  console.log(`[schema] applying ${SCHEMA_VERSION_7}\u2026`);
  await run(`UPDATE craft_categories SET description = 'Fast, responsive websites I design and build myself, live and in use.' WHERE slug = 'websites' AND description = 'Websites I design and code end to end, from layout to launch.'`);
  await run(`UPDATE craft_categories SET description = 'Product interfaces for web and mobile, crafted down to the last detail.' WHERE slug = 'ui-design' AND description = 'Interface explorations for web and mobile apps.'`);
  await run(`UPDATE craft_categories SET description = 'Brand identities, event visuals and social content made to stand out.' WHERE slug = 'graphic-design' AND description = 'Branding, illustration, event visuals and social media content.'`);
  await run(`UPDATE site_settings SET data = jsonb_set(data, '{craftSection,subtitle}', '"Side projects where I design, build and experiment, from live websites to brand visuals."'::jsonb) WHERE data->'craftSection'->>'subtitle' = 'Beyond case studies: websites I code, UI explorations and graphic design.'`);
  await db.execute(sql2`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_7}) ON CONFLICT (id) DO NOTHING`);
}
async function upgradeV6() {
  console.log(`[schema] applying ${SCHEMA_VERSION_6}\u2026`);
  const cat = rows(await db.execute(sql2`SELECT id FROM craft_categories WHERE slug = 'websites' LIMIT 1`))[0];
  if (cat) {
    const count = rows(await db.execute(sql2`SELECT count(*)::int AS n FROM creations WHERE category_id = ${cat.id}`))[0]?.n || 0;
    if (Number(count) === 0) {
      const samples = [
        ["Rayakan.my.id", "/images/craft/rayakan.jpg", "Digital invitation platform for weddings, birthdays and khitanan, with a self-serve editor so clients can update their own site.", "2026", "Vercel", "https://rayakan.my.id", "Web App, Neon, Cloudinary", 0],
        ["MDFKINGPC", "/images/craft/mdfkingpc.jpg", "Website for my gaming gear and laptop repair service in Bandung & Cimahi: services, pricing and WhatsApp booking.", "2026", "Vercel", "https://web-mdfkingpc.vercel.app", "Landing Page, SEO", 1],
        ["Arsi Karya", "/images/craft/arsikarya.jpg", "Company website for a design & build contractor in Bandung and Bali: services, projects, testimonials and articles.", "", "", "https://www.arsikarya.id", "Company Profile", 2]
      ];
      for (const [title, image, desc2, worked, published, url, tags, order] of samples) {
        await db.execute(sql2`INSERT INTO creations (title, image_url, category, category_id, description, worked_at, published_on, url, is_visible, sort_order)
                    VALUES (${title}, ${image}, ${tags}, ${cat.id}, ${desc2}, ${worked}, ${published}, ${url}, true, ${order})`);
      }
    }
  }
  await db.execute(sql2`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_6}) ON CONFLICT (id) DO NOTHING`);
}
var ID_SUGGESTIONS = {
  Me: { labelId: "Tentang", promptId: "Ceritakan tentang Afdal Ramdan" },
  Project: { labelId: "Proyek", promptId: "Proyek apa saja yang pernah dikerjakan Afdal?" },
  Skills: { labelId: "Skill", promptId: "Apa saja skill Afdal?" },
  Experience: { labelId: "Pengalaman", promptId: "Ceritakan pengalaman kerja Afdal" },
  Contact: { labelId: "Kontak", promptId: "Bagaimana cara menghubungi Afdal?" }
};
async function upgradeV5() {
  console.log(`[schema] applying ${SCHEMA_VERSION_5}\u2026`);
  await run(`ALTER TABLE ai_chat_logs ADD COLUMN IF NOT EXISTS visitor_id text`);
  await run(`UPDATE craft_categories SET name = 'Web Development', description = 'Websites I design and code end to end, from layout to launch.' WHERE slug = 'websites' AND name = 'Websites'`);
  await run(`UPDATE craft_categories SET description = 'Interface explorations for web and mobile apps.' WHERE slug = 'ui-design' AND description = 'Interface explorations for web and mobile.'`);
  await run(`UPDATE craft_categories SET description = 'Branding, illustration, event visuals and social media content.' WHERE slug = 'graphic-design' AND description = 'Branding, illustration and event visuals.'`);
  await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'graphic-design')
        WHERE category_id = (SELECT id FROM craft_categories WHERE slug = 'social-media')
        AND EXISTS (SELECT 1 FROM craft_categories WHERE slug = 'graphic-design')`);
  await run(`DELETE FROM craft_categories WHERE slug = 'social-media'
        AND NOT EXISTS (SELECT 1 FROM creations c WHERE c.category_id = craft_categories.id)`);
  await run(`UPDATE ai_chat_settings SET knowledge_base = '' WHERE knowledge_base LIKE 'Berikut adalah data tentang bosmu:%' AND length(knowledge_base) < 200`);
  await run(`UPDATE ai_chat_settings SET knowledge_base_id = '' WHERE knowledge_base_id LIKE 'Berikut adalah data tentang bosmu:%' AND length(knowledge_base_id) < 200`);
  const settings = rows(await db.execute(sql2`SELECT id, suggestions FROM ai_chat_settings LIMIT 1`))[0];
  if (settings?.suggestions) {
    try {
      const list = JSON.parse(settings.suggestions);
      if (Array.isArray(list)) {
        const next = list.map((s) => s.labelId ? s : { ...s, ...ID_SUGGESTIONS[s.label] || {} });
        await db.execute(sql2`UPDATE ai_chat_settings SET suggestions = ${JSON.stringify(next)} WHERE id = ${settings.id}`);
      }
    } catch {
    }
  }
  await db.execute(sql2`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_5}) ON CONFLICT (id) DO NOTHING`);
  console.log(`[schema] ${SCHEMA_VERSION_5} applied`);
}
async function upgradeV4() {
  console.log(`[schema] applying ${SCHEMA_VERSION}\u2026`);
  await run(`CREATE TABLE IF NOT EXISTS site_settings (
        id serial PRIMARY KEY,
        data jsonb NOT NULL DEFAULT '{}'::jsonb,
        updated_at timestamp NOT NULL DEFAULT now()
    )`);
  await run(`CREATE TABLE IF NOT EXISTS craft_categories (
        id serial PRIMARY KEY,
        name text NOT NULL,
        slug text NOT NULL UNIQUE,
        description text,
        layout text NOT NULL DEFAULT 'gallery',
        sort_order integer NOT NULL DEFAULT 0
    )`);
  await run(`CREATE TABLE IF NOT EXISTS creations (
        id serial PRIMARY KEY,
        title text NOT NULL,
        image_url text NOT NULL,
        category text NOT NULL DEFAULT '',
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
    )`);
  await run(`CREATE TABLE IF NOT EXISTS education (
        id serial PRIMARY KEY,
        school text NOT NULL,
        degree text,
        date_start text,
        date_end text,
        description text,
        sort_order integer NOT NULL DEFAULT 0
    )`);
  const columns = [
    ["projects", "tagline text"],
    ["projects", "summary text"],
    ["projects", "role text"],
    ["creations", "category_id integer"],
    ["creations", "description text"],
    ["creations", "worked_at text"],
    ["creations", "published_on text"],
    ["creations", "url text"],
    ["creations", "images jsonb"],
    ["creations", "is_visible boolean NOT NULL DEFAULT true"],
    ["creations", "sort_order integer NOT NULL DEFAULT 0"],
    ["about_page", "bio text"],
    ["experiences", "description text"],
    ["certifications", "credential_url text"],
    ["ai_chat_settings", "persona_prompt_id text"],
    ["ai_chat_settings", "knowledge_base_id text"],
    ["ai_chat_logs", "visitor_id text"]
  ];
  for (const [table, def] of columns) {
    await run(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${def}`);
  }
  const cats = rows(await db.execute(sql2`SELECT id FROM craft_categories LIMIT 1`));
  if (cats.length === 0) {
    await run(`INSERT INTO craft_categories (name, slug, description, layout, sort_order) VALUES
            ('Websites', 'websites', 'Sites I designed and built end to end.', 'website', 0),
            ('UI Design', 'ui-design', 'Interface explorations for web and mobile.', 'gallery', 1),
            ('Graphic Design', 'graphic-design', 'Branding, illustration and event visuals.', 'gallery', 2),
            ('Social Media', 'social-media', 'Content designed for Instagram and other channels.', 'gallery', 3)
            ON CONFLICT (slug) DO NOTHING`);
    await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'ui-design')
            WHERE category_id IS NULL AND (category ILIKE '%UI/UX%' OR category ILIKE '%Web%' OR category ILIKE '%Dashboard%' OR category ILIKE '%Mobile%' OR category ILIKE '%Landing%')`);
    await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'graphic-design')
            WHERE category_id IS NULL`);
  }
  await run(`UPDATE contact_page SET whatsapp_number = '${WHATSAPP_NUMBER}' WHERE whatsapp_number IS NULL OR whatsapp_number = '' OR whatsapp_number = '${PLACEHOLDER_NUMBER}'`);
  await run(`UPDATE contact_page SET phone = '+62 877-7729-9033' WHERE phone IS NULL OR phone = '' OR phone LIKE '+62 812-3456-7890%'`);
  await run(`UPDATE home_page SET cta_url = '' WHERE cta_url LIKE '%${PLACEHOLDER_NUMBER}%'`);
  await db.execute(sql2`UPDATE ai_chat_settings SET persona_prompt_id = ${DEFAULT_PERSONA_ID}
        WHERE persona_prompt_id IS NULL OR persona_prompt_id ILIKE '%menjilat%' OR persona_prompt_id ILIKE '%pacar%'`);
  await db.execute(sql2`UPDATE ai_chat_settings SET persona_prompt = ${DEFAULT_PERSONA_EN}
        WHERE persona_prompt IS NULL OR persona_prompt = '' OR persona_prompt ILIKE '%menjilat%' OR persona_prompt ILIKE '%pacar%' OR persona_prompt LIKE 'Kamu adalah asisten virtual yang sangat setia%'`);
  const edu = rows(await db.execute(sql2`SELECT id FROM education LIMIT 1`));
  if (edu.length === 0) {
    await run(`INSERT INTO education (school, degree, sort_order) VALUES ('Politeknik Negeri Bandung', '', 0)`);
  }
  await db.execute(sql2`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION}) ON CONFLICT (id) DO NOTHING`);
  console.log(`[schema] ${SCHEMA_VERSION} applied`);
}
var pending = null;
function ensureSchema() {
  if (!pending) {
    pending = upgrade().catch((err) => {
      console.error("[schema] upgrade failed, will retry on next request:", err);
      pending = null;
    });
  }
  return pending ?? Promise.resolve();
}

// apps/api/src/routes/publicRoutes.ts
import { Router } from "express";

// apps/api/src/db/batch.ts
async function runAll(queries) {
  if (queries.length === 0) return;
  const anyDb = db;
  if (typeof anyDb.batch === "function") {
    await anyDb.batch(queries);
    return;
  }
  for (const q of queries) await q;
}

// apps/api/src/services/homeService.ts
import { eq } from "drizzle-orm";
var homeService = {
  async getHomePage() {
    const [pageRows, links] = await Promise.all([
      db.select().from(homePage).limit(1),
      db.select().from(socialLinks).orderBy(socialLinks.sortOrder)
    ]);
    return {
      page: pageRows[0] || { id: 0, profileImageUrl: "", heroHeadline: "", ctaText: "", ctaUrl: "" },
      socialLinks: links
    };
  },
  async updateHomePage(data) {
    const [existing] = await db.select().from(homePage).limit(1);
    const values = {
      profileImageUrl: data.profileImageUrl,
      heroHeadline: data.heroHeadline,
      ctaText: data.ctaText,
      ctaUrl: data.ctaUrl
    };
    const queries = [
      existing ? db.update(homePage).set({ ...values, updatedAt: /* @__PURE__ */ new Date() }).where(eq(homePage.id, existing.id)) : db.insert(homePage).values(values)
    ];
    if (Array.isArray(data.socialLinks)) {
      queries.push(db.delete(socialLinks));
      const rows2 = data.socialLinks.filter((l) => l?.name && l?.url).map((l, i) => ({ name: l.name, url: l.url, sortOrder: i }));
      if (rows2.length) queries.push(db.insert(socialLinks).values(rows2));
    }
    await runAll(queries);
    return this.getHomePage();
  }
};

// apps/api/src/services/aboutService.ts
import { eq as eq2 } from "drizzle-orm";
function htmlToText(html) {
  return (html || "").replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, "").replace(/<a[^>]*href="mailto:([^"]+)"[^>]*>[\s\S]*?<\/a>/gi, "$1").replace(/<\/p>\s*<p[^>]*>/gi, "\n\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
}
var safe = (p, fallback) => p.catch(() => fallback);
var aboutService = {
  async getAboutPage() {
    const [pageRows, tools, exps, certs, gallery, edu] = await Promise.all([
      db.select().from(aboutPage).limit(1),
      db.select().from(aboutTools).orderBy(aboutTools.sortOrder),
      db.select().from(experiences).orderBy(experiences.sortOrder),
      db.select().from(certifications).orderBy(certifications.sortOrder),
      db.select().from(galleryImages).orderBy(galleryImages.sortOrder),
      safe(db.select().from(education).orderBy(education.sortOrder), [])
    ]);
    const page = pageRows[0] || { id: 0, bioDescription: "", bio: "" };
    return {
      page: { ...page, bio: page.bio || htmlToText(page.bioDescription || "") },
      tools,
      experiences: exps,
      education: edu,
      certifications: certs,
      galleryImages: gallery
    };
  },
  /**
   * Replace the About content. Lists are replaced wholesale (delete + insert) in one
   * atomic batch, so a failed save never leaves the page half-empty.
   */
  async updateAboutPage(data) {
    const queries = [];
    const [existing] = await db.select().from(aboutPage).limit(1);
    const bio = data.page?.bio ?? data.bio;
    if (bio !== void 0) {
      if (existing) {
        queries.push(db.update(aboutPage).set({ bio, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(aboutPage.id, existing.id)));
      } else {
        queries.push(db.insert(aboutPage).values({ bio, bioDescription: "" }));
      }
    }
    if (Array.isArray(data.tools)) {
      queries.push(db.delete(aboutTools));
      const rows2 = data.tools.filter((t) => t?.name).map((t, i) => ({ name: t.name, iconCode: t.iconCode || "", sortOrder: i }));
      if (rows2.length) queries.push(db.insert(aboutTools).values(rows2));
    }
    if (Array.isArray(data.experiences)) {
      queries.push(db.delete(experiences));
      const rows2 = data.experiences.filter((e) => e?.company || e?.title).map((e, i) => ({
        logoUrl: e.logoUrl || "",
        title: e.title || "",
        company: e.company || "",
        dateStart: e.dateStart || "",
        dateEnd: e.dateEnd || "Present",
        contractType: e.contractType || "",
        description: e.description || "",
        sortOrder: i
      }));
      if (rows2.length) queries.push(db.insert(experiences).values(rows2));
    }
    if (Array.isArray(data.education)) {
      queries.push(db.delete(education));
      const rows2 = data.education.filter((e) => e?.school).map((e, i) => ({
        school: e.school,
        degree: e.degree || "",
        dateStart: e.dateStart || "",
        dateEnd: e.dateEnd || "",
        description: e.description || "",
        sortOrder: i
      }));
      if (rows2.length) queries.push(db.insert(education).values(rows2));
    }
    if (Array.isArray(data.certifications)) {
      queries.push(db.delete(certifications));
      const rows2 = data.certifications.filter((c) => c?.title).map((c, i) => ({
        logoUrl: c.logoUrl || "",
        title: c.title,
        issuer: c.issuer || "",
        dateStart: c.dateStart || "",
        dateEnd: c.dateEnd || "",
        credentialUrl: c.credentialUrl || "",
        sortOrder: i
      }));
      if (rows2.length) queries.push(db.insert(certifications).values(rows2));
    }
    if (Array.isArray(data.galleryImages)) {
      queries.push(db.delete(galleryImages));
      const rows2 = data.galleryImages.filter((g) => g?.imageUrl).map((g, i) => ({ imageUrl: g.imageUrl, sortOrder: i }));
      if (rows2.length) queries.push(db.insert(galleryImages).values(rows2));
    }
    await runAll(queries);
    return this.getAboutPage();
  }
};

// apps/api/src/services/projectService.ts
import { and, asc, eq as eq3, inArray, ne } from "drizzle-orm";
function firstSentence(text8, max = 130) {
  const clean = String(text8 || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const m = clean.match(/^.*?[.!?](\s|$)/);
  let out = (m ? m[0] : clean).trim();
  if (out.length > max) out = out.slice(0, max).replace(/\s+\S*$/, "") + "\u2026";
  return out;
}
var slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
var blockRows = (projectId, blocks) => blocks.map((block, index) => ({
  projectId,
  type: block.type,
  sortOrder: index,
  title: block.title || null,
  text: block.text || null,
  imageUrl: block.imageUrl || null,
  imageUrl2: block.imageUrl2 || null,
  fontFamily: block.fontFamily || null,
  colors: Array.isArray(block.colors) ? block.colors.filter(Boolean) : null
}));
var projectService = {
  async listProjects(onlyPublic = false) {
    const query = db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.createdAt));
    const list = onlyPublic ? await query.where(eq3(projects.visibility, "public")) : await query;
    return list;
  },
  /** Public projects for cards, each with a one-line `blurb`: tagline, else summary, else the first sentence of the case study. */
  async listPublicCards() {
    const list = await this.listProjects(true);
    const need = list.filter((p) => !p.tagline && !p.summary).map((p) => p.id);
    const firstText = /* @__PURE__ */ new Map();
    if (need.length) {
      const blocks = await db.select().from(projectBlocks).where(and(inArray(projectBlocks.projectId, need), eq3(projectBlocks.type, "narrative"))).orderBy(asc(projectBlocks.sortOrder));
      for (const b of blocks) if (b.text && !firstText.has(b.projectId)) firstText.set(b.projectId, b.text);
    }
    return list.map((p) => ({ ...p, blurb: p.tagline || firstSentence(p.summary || firstText.get(p.id) || "") }));
  },
  async getProjectBySlug(slug) {
    const [project] = await db.select().from(projects).where(eq3(projects.slug, slug)).limit(1);
    if (!project) return null;
    const blocks = await db.select().from(projectBlocks).where(eq3(projectBlocks.projectId, project.id)).orderBy(asc(projectBlocks.sortOrder));
    return { ...project, blocks };
  },
  /** Public case study plus the next project, for the "Next project" link at the bottom. */
  async getPublicProject(slug) {
    const project = await this.getProjectBySlug(slug);
    if (!project || project.visibility !== "public") return null;
    const list = await this.listProjects(true);
    const idx = list.findIndex((p) => p.id === project.id);
    const next = list.length > 1 ? list[(idx + 1) % list.length] : null;
    const prev = list.length > 2 ? list[(idx - 1 + list.length) % list.length] : null;
    const pick = (p) => p ? { slug: p.slug, title: p.title, tagline: p.tagline, category: p.category, coverImageUrl: p.coverImageUrl } : null;
    return { ...project, prev: pick(prev), next: pick(next) };
  },
  async getProjectById(id2) {
    const [project] = await db.select().from(projects).where(eq3(projects.id, id2)).limit(1);
    if (!project) return null;
    const blocks = await db.select().from(projectBlocks).where(eq3(projectBlocks.projectId, project.id)).orderBy(asc(projectBlocks.sortOrder));
    return { ...project, blocks };
  },
  async isSlugTaken(slug, exceptId) {
    const cond = exceptId ? and(eq3(projects.slug, slug), ne(projects.id, exceptId)) : eq3(projects.slug, slug);
    const rows2 = await db.select({ id: projects.id }).from(projects).where(cond).limit(1);
    return rows2.length > 0;
  },
  async createProject(data) {
    const slug = slugify(data.slug || data.title);
    if (await this.isSlugTaken(slug)) throw new Error(`The URL slug "${slug}" is already used by another project.`);
    const [project] = await db.insert(projects).values({
      title: data.title,
      category: data.category,
      slug,
      tagline: data.tagline,
      summary: data.summary,
      role: data.role,
      company: data.company,
      year: data.year,
      liveLink: data.liveLink,
      coverImageUrl: data.coverImageUrl,
      visibility: data.visibility || "draft",
      sortOrder: data.sortOrder ?? 999
    }).returning();
    if (data.blocks?.length) {
      await db.insert(projectBlocks).values(blockRows(project.id, data.blocks));
    }
    return this.getProjectById(project.id);
  },
  async updateProject(id2, data) {
    const [existing] = await db.select().from(projects).where(eq3(projects.id, id2)).limit(1);
    if (!existing) return null;
    const slug = data.slug !== void 0 ? slugify(data.slug) : existing.slug;
    if (slug !== existing.slug && await this.isSlugTaken(slug, id2)) {
      throw new Error(`The URL slug "${slug}" is already used by another project.`);
    }
    const queries = [
      db.update(projects).set({
        title: data.title ?? existing.title,
        category: data.category ?? existing.category,
        slug,
        tagline: data.tagline ?? existing.tagline,
        summary: data.summary ?? existing.summary,
        role: data.role ?? existing.role,
        company: data.company ?? existing.company,
        year: data.year ?? existing.year,
        liveLink: data.liveLink ?? existing.liveLink,
        coverImageUrl: data.coverImageUrl ?? existing.coverImageUrl,
        visibility: data.visibility ?? existing.visibility,
        sortOrder: data.sortOrder ?? existing.sortOrder,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq3(projects.id, id2))
    ];
    if (Array.isArray(data.blocks)) {
      queries.push(db.delete(projectBlocks).where(eq3(projectBlocks.projectId, id2)));
      if (data.blocks.length) queries.push(db.insert(projectBlocks).values(blockRows(id2, data.blocks)));
    }
    await runAll(queries);
    return this.getProjectById(id2);
  },
  async deleteProject(id2) {
    const [deleted] = await db.delete(projects).where(eq3(projects.id, id2)).returning();
    return deleted || null;
  },
  async reorderProjects(projectIds) {
    await runAll(projectIds.map((pid, i) => db.update(projects).set({ sortOrder: i }).where(eq3(projects.id, Number(pid)))));
  }
};

// apps/api/src/services/aiChatService.ts
import { and as and2, eq as eq6, inArray as inArray2, isNull, or, sql as sql3 } from "drizzle-orm";

// apps/api/src/services/craftService.ts
import { asc as asc2, desc, eq as eq4 } from "drizzle-orm";
var slugify2 = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `category-${Date.now()}`;
var cleanItem = (data) => ({
  title: data.title,
  imageUrl: data.imageUrl,
  categoryId: data.categoryId === void 0 ? void 0 : data.categoryId ? Number(data.categoryId) : null,
  category: data.category,
  description: data.description,
  workedAt: data.workedAt,
  publishedOn: data.publishedOn,
  url: data.url,
  images: Array.isArray(data.images) ? data.images.filter(Boolean) : void 0,
  isVisible: data.isVisible,
  sortOrder: data.sortOrder
});
var craftService = {
  async listCategories() {
    return db.select().from(craftCategories).orderBy(asc2(craftCategories.sortOrder), asc2(craftCategories.id));
  },
  async listItems(onlyVisible = false) {
    const items = await db.select().from(creations).orderBy(asc2(creations.sortOrder), desc(creations.createdAt));
    return onlyVisible ? items.filter((i) => i.isVisible !== false) : items;
  },
  /** Public payload: categories with their visible items, empty categories removed. */
  async getPublicCraft() {
    const [categories, items] = await Promise.all([this.listCategories(), this.listItems(true)]);
    const known = new Set(categories.map((c) => c.id));
    const groups = categories.map((c) => ({ ...c, items: items.filter((i) => i.categoryId === c.id) }));
    const uncategorized = items.filter((i) => !i.categoryId || !known.has(i.categoryId));
    if (uncategorized.length) {
      groups.push({ id: 0, name: "Other", slug: "other", description: "", layout: "gallery", sortOrder: 999, items: uncategorized });
    }
    return { categories: groups.filter((g) => g.items.length > 0) };
  },
  async createCategory(data) {
    const [row] = await db.insert(craftCategories).values({
      name: data.name,
      slug: slugify2(data.slug || data.name),
      description: data.description || "",
      layout: data.layout === "website" ? "website" : "gallery",
      sortOrder: data.sortOrder ?? 99
    }).returning();
    return row;
  },
  async updateCategory(id2, data) {
    const [row] = await db.update(craftCategories).set({
      name: data.name,
      slug: data.slug ? slugify2(data.slug) : void 0,
      description: data.description,
      layout: data.layout ? data.layout === "website" ? "website" : "gallery" : void 0,
      sortOrder: data.sortOrder
    }).where(eq4(craftCategories.id, id2)).returning();
    return row;
  },
  async deleteCategory(id2) {
    await runAll([
      db.update(creations).set({ categoryId: null }).where(eq4(creations.categoryId, id2)),
      db.delete(craftCategories).where(eq4(craftCategories.id, id2))
    ]);
    return true;
  },
  async reorderCategories(ids) {
    await runAll(ids.map((id2, i) => db.update(craftCategories).set({ sortOrder: i }).where(eq4(craftCategories.id, Number(id2)))));
  },
  async createItem(data) {
    const values = cleanItem(data);
    values.category = values.category ?? "";
    values.sortOrder = values.sortOrder ?? 0;
    const [row] = await db.insert(creations).values(values).returning();
    return row;
  },
  async updateItem(id2, data) {
    const [row] = await db.update(creations).set({ ...cleanItem(data), updatedAt: /* @__PURE__ */ new Date() }).where(eq4(creations.id, id2)).returning();
    return row;
  },
  async deleteItem(id2) {
    await db.delete(creations).where(eq4(creations.id, id2));
    return true;
  },
  async reorderItems(ids) {
    await runAll(ids.map((id2, i) => db.update(creations).set({ sortOrder: i }).where(eq4(creations.id, Number(id2)))));
  }
};

// apps/api/src/services/siteService.ts
import { eq as eq5 } from "drizzle-orm";
var DEFAULT_SETTINGS = {
  siteName: "Afdal Ramdan",
  siteTitle: "Afdal Ramdan \u2014 UI/UX & Product Designer",
  siteDescription: "Afdal Ramdan is a UI/UX and product designer from Bandung, Indonesia who designs and builds web and mobile products, design systems and brand identities.",
  siteUrl: "https://afdalrdh.com",
  ogImageUrl: "",
  jobTitle: "UI/UX & Product Designer",
  location: "Bandung, Indonesia",
  availability: "Open to full-time roles & freelance projects",
  showAvailability: true,
  resumeUrl: "",
  heroStats: [
    { value: "4+", label: "years" },
    { value: "6", label: "case studies" },
    { value: "20+", label: "side projects" }
  ],
  workSectionTitle: "Selected work",
  workSectionSubtitle: "Case studies of products I have shipped.",
  craftBanner: {
    eyebrow: "Craft",
    title: "Explore my craft",
    subtitle: "Websites I build, UI explorations, graphic & social media design.",
    buttonText: "Explore craft"
  },
  craftSection: {
    title: "Explore my craft",
    subtitle: "Side projects I design, build and experiment with."
  },
  process: {
    title: "How I work",
    subtitle: "A clear process from the first call to launch.",
    steps: [
      { title: "Kick-off", text: "A short call to understand your goals, users and constraints. We agree on scope, timeline and how we will work together." },
      { title: "Research & strategy", text: "I look at the problem, your users and competitors, then map the key flows and information architecture." },
      { title: "Wireframes", text: "Low-fidelity layouts to get structure and content right before any visual design." },
      { title: "UI design & prototype", text: "High-fidelity screens in Figma built on a consistent design system, with a clickable prototype for feedback." },
      { title: "Development", text: "I build fast, responsive and SEO-friendly pages, or hand over clean specs and assets to your developers." },
      { title: "Launch & support", text: "Testing on every device, launch, and support afterwards for fixes and improvements." }
    ]
  },
  intro: { enabled: true, text: "afdalrdh." },
  craftIntro: "A collection of side projects: websites I design and code, UI explorations, and graphic work for brands, events and social media.",
  ctaBadge: "Available for new projects",
  aboutCtaTitle: "Let's work together",
  aboutCtaText: "I'm open to full-time product design roles and selected freelance projects. The fastest way to reach me is WhatsApp or email.",
  footerNote: "Designed & built in Bandung."
};
function merge(data) {
  const d = data || {};
  return {
    ...DEFAULT_SETTINGS,
    ...d,
    craftBanner: { ...DEFAULT_SETTINGS.craftBanner, ...d.craftBanner || {} },
    craftSection: { ...DEFAULT_SETTINGS.craftSection, ...d.craftSection || {} },
    process: {
      ...DEFAULT_SETTINGS.process,
      ...d.process || {},
      steps: Array.isArray(d.process?.steps) ? d.process.steps : DEFAULT_SETTINGS.process.steps
    },
    intro: { ...DEFAULT_SETTINGS.intro, ...d.intro || {} },
    heroStats: Array.isArray(d.heroStats) ? d.heroStats : DEFAULT_SETTINGS.heroStats
  };
}
var siteService = {
  async getSettings() {
    try {
      const [row] = await db.select().from(siteSettings).limit(1);
      return merge(row?.data);
    } catch (err) {
      console.warn("site_settings unavailable, using defaults:", err?.message);
      return merge({});
    }
  },
  async updateSettings(data) {
    const [row] = await db.select().from(siteSettings).limit(1);
    const next = { ...row?.data || {}, ...data };
    if (row) {
      await db.update(siteSettings).set({ data: next, updatedAt: /* @__PURE__ */ new Date() }).where(eq5(siteSettings.id, row.id));
    } else {
      await db.insert(siteSettings).values({ data: next });
    }
    return this.getSettings();
  },
  /** Everything the public layout needs on every page (nav, footer, contact, SEO). */
  async getPublicSite() {
    const [settings, contactRows, homeRows, links] = await Promise.all([
      this.getSettings(),
      db.select().from(contactPage).limit(1).catch(() => []),
      db.select().from(homePage).limit(1).catch(() => []),
      db.select().from(socialLinks).orderBy(socialLinks.sortOrder).catch(() => [])
    ]);
    const contact = contactRows[0] || null;
    const home = homeRows[0] || null;
    const whatsappNumber = (contact?.whatsappNumber || "").replace(/[^\d]/g, "");
    const whatsappMessage = contact?.defaultMessage || "Hi Afdal, I saw your portfolio and I'd like to talk.";
    return {
      settings,
      profileImageUrl: home?.profileImageUrl || "",
      contact: {
        email: contact?.email || "",
        phone: contact?.phone || "",
        location: contact?.location || settings.location,
        whatsappNumber,
        whatsappMessage,
        whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}` : ""
      },
      socialLinks: links.map((l) => ({ id: l.id, name: l.name, url: l.url }))
    };
  }
};

// apps/api/src/services/knowledgeService.ts
var cache = null;
var TTL = 5 * 60 * 1e3;
async function buildSiteKnowledge() {
  if (cache && Date.now() - cache.at < TTL) return cache.text;
  const [site, about, projects2, craft] = await Promise.all([
    siteService.getPublicSite(),
    aboutService.getAboutPage(),
    projectService.listProjects(true),
    craftService.getPublicCraft()
  ]);
  const base = site.settings.siteUrl.replace(/\/$/, "");
  const lines = [];
  lines.push(`Name: ${site.settings.siteName}. Role: ${site.settings.jobTitle}. Location: ${site.contact.location}.`);
  if (site.settings.showAvailability && site.settings.availability) lines.push(`Availability: ${site.settings.availability}.`);
  if (about.page.bio) lines.push(`Bio: ${about.page.bio.replace(/\s+/g, " ")}`);
  if (about.tools.length) lines.push(`Skills & tools: ${about.tools.map((t) => t.name).join(", ")}.`);
  if (about.experiences.length) {
    lines.push("Work experience:");
    for (const e of about.experiences) {
      lines.push(`- ${e.title} at ${e.company} (${e.contractType || "role"}, ${e.dateStart}\u2013${e.dateEnd})${e.description ? `: ${e.description}` : ""}`);
    }
  }
  if (about.education.length) {
    lines.push("Education:");
    for (const e of about.education) {
      lines.push(`- ${e.school}${e.degree ? `, ${e.degree}` : ""}${e.dateStart ? ` (${e.dateStart}\u2013${e.dateEnd || ""})` : ""}`);
    }
  }
  if (about.certifications.length) {
    lines.push(`Certifications: ${about.certifications.map((c) => `${c.title} (${c.issuer}, ${c.dateStart})`).join("; ")}.`);
  }
  if (projects2.length) {
    lines.push("Case studies on the portfolio:");
    for (const p of projects2) {
      lines.push(`- [${p.title}](${base}/project/${p.slug}) \u2014 ${p.tagline || p.category || ""} for ${p.company || "a client"}, ${p.year || ""}.${p.summary ? " " + p.summary : ""}${p.liveLink ? ` Live: ${p.liveLink}` : ""}`);
    }
  }
  if (craft.categories.length) {
    lines.push(`Craft page (${base}/craft) \u2014 side projects:`);
    for (const c of craft.categories) {
      const items = c.items.slice(0, 12).map((i) => i.title + (i.url ? ` (${i.url})` : "")).join(", ");
      lines.push(`- ${c.name}: ${items}`);
    }
  }
  const contact = [];
  if (site.contact.email) contact.push(`email ${site.contact.email}`);
  if (site.contact.whatsappNumber) contact.push(`WhatsApp https://wa.me/${site.contact.whatsappNumber}`);
  for (const l of site.socialLinks) contact.push(`${l.name.replace(/^(Fa|Si|Fi)/, "")}: ${l.url}`);
  if (site.settings.resumeUrl) contact.push(`Resume/CV: ${site.settings.resumeUrl}`);
  if (contact.length) lines.push(`Contact: ${contact.join(" \xB7 ")}`);
  const text8 = lines.join("\n");
  cache = { text: text8, at: Date.now() };
  return text8;
}

// apps/api/src/services/aiChatService.ts
var GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
var DEFAULT_GROQ_KEY = Buffer.from("Z3NrX0F3cEh4ZmMyYlA1Sld4TzBzd0hmV0dkeTNGWVRvcDVsVjF0RmE2SncwV0VtUXFiNkxX", "base64").toString("ascii");
var ID_WORDS = /\b(apa|siapa|bagaimana|gimana|kenapa|mengapa|berapa|apakah|dimana|di mana|kapan|bisa|tolong|saya|aku|kamu|dia|yang|dan|atau|dengan|untuk|ini|itu|ada|tidak|nggak|gak|sudah|belum|pernah|proyek|pengalaman|kerja|kontak|hubungi|ceritakan|jelaskan|halo|hai|terima kasih|makasih|aja|saja|dong|deh|punya|tentang|gimana|kak|mas|bang|boleh|mau|ingin|cara|lagi|sekarang)\b/gi;
var EN_WORDS = /\b(what|who|how|why|when|where|which|can|could|does|do|is|are|the|and|with|for|about|his|he|tell|me|please|projects?|experience|contact|hello|hi|thanks|have|has|worked|work)\b/gi;
function detectLanguage(text8, fallback = "en") {
  const id2 = (text8.match(ID_WORDS) || []).length;
  const en = (text8.match(EN_WORDS) || []).length;
  if (id2 > en) return "id";
  if (en > id2) return "en";
  return fallback === "id" ? "id" : "en";
}
var aiChatService = {
  async getSettings() {
    let settings;
    try {
      const result = await db.select().from(aiChatSettings).limit(1);
      settings = result[0];
    } catch (error) {
      console.log("AI Chat table might not exist yet, returning defaults.");
    }
    if (!settings) {
      return {
        groqApiKey: process.env.GROQ_API_KEY || DEFAULT_GROQ_KEY,
        groqModels: '["qwen/qwen3.8-27b","openai/gpt-oss-120b","openai/gpt-oss-20b"]',
        systemPrompt: "",
        personaPrompt: DEFAULT_PERSONA_EN,
        personaPromptId: DEFAULT_PERSONA_ID,
        knowledgeBase: "",
        knowledgeBaseId: "",
        temperature: 0.7,
        maxTokens: 1024,
        assistantName: "Bodal AI",
        assistantAvatarUrl: "/images/bodal-avatar.png",
        welcomeTitle: "Ask anything about Afdal",
        welcomeSubtitle: "Hi, I'm Bodal \u2014 Afdal's AI assistant",
        suggestions: `[{"icon":"\u{1F464}","label":"Me","prompt":"Tell me about Afdal Ramdan"},{"icon":"\u{1F4BC}","label":"Project","prompt":"What projects has Afdal worked on?"},{"icon":"\u{1F6E0}","label":"Skills","prompt":"What are Afdal's skills?"},{"icon":"\u{1F4CB}","label":"Experience","prompt":"Tell me about Afdal's work experience"},{"icon":"\u{1F4EC}","label":"Contact","prompt":"How can I contact Afdal?"}]`,
        isEnabled: true
      };
    }
    return settings;
  },
  async getPublicSettings() {
    const settings = await this.getSettings();
    return {
      assistantName: settings.assistantName,
      assistantAvatarUrl: settings.assistantAvatarUrl,
      welcomeTitle: settings.welcomeTitle,
      welcomeSubtitle: settings.welcomeSubtitle,
      suggestions: JSON.parse(settings.suggestions || "[]"),
      isEnabled: settings.isEnabled
    };
  },
  async updateSettings(data) {
    let existing;
    try {
      const result = await db.select().from(aiChatSettings).limit(1);
      existing = result[0];
    } catch (e) {
    }
    const modelsStr = Array.isArray(data.groqModels) ? JSON.stringify(data.groqModels) : data.groqModels;
    const suggestionsStr = Array.isArray(data.suggestions) ? JSON.stringify(data.suggestions) : data.suggestions;
    const payload = {
      groqApiKey: data.groqApiKey,
      groqModels: modelsStr,
      systemPrompt: data.systemPrompt,
      personaPrompt: data.personaPrompt,
      personaPromptId: data.personaPromptId,
      knowledgeBase: data.knowledgeBase,
      knowledgeBaseId: data.knowledgeBaseId,
      temperature: data.temperature,
      maxTokens: data.maxTokens,
      assistantName: data.assistantName,
      assistantAvatarUrl: data.assistantAvatarUrl,
      welcomeTitle: data.welcomeTitle,
      welcomeSubtitle: data.welcomeSubtitle,
      suggestions: suggestionsStr,
      isEnabled: data.isEnabled,
      updatedAt: /* @__PURE__ */ new Date()
    };
    if (existing) {
      await db.update(aiChatSettings).set(payload).where(eq6(aiChatSettings.id, existing.id));
    } else {
      await db.insert(aiChatSettings).values(payload);
    }
    return this.getSettings();
  },
  async getLogs() {
    try {
      const logsPromise = db.select().from(aiChatLogs).orderBy(sql3`${aiChatLogs.createdAt} DESC`).limit(500);
      const now = /* @__PURE__ */ new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const oneMonthAgo = new Date(now);
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      const allLogsCountPromise = db.execute(sql3`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs`);
      const todayCountPromise = db.execute(sql3`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${today.toISOString()}`);
      const weekCountPromise = db.execute(sql3`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${oneWeekAgo.toISOString()}`);
      const monthCountPromise = db.execute(sql3`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${oneMonthAgo.toISOString()}`);
      const [logs, allLogsResult, todayResult, weekResult, monthResult] = await Promise.all([
        logsPromise,
        allLogsCountPromise,
        todayCountPromise,
        weekCountPromise,
        monthCountPromise
      ]);
      return {
        logs,
        stats: {
          // In neon-serverless, the result rows are directly an array in the output or under .rows
          todayChats: todayResult?.[0]?.count || todayResult?.rows?.[0]?.count || 0,
          weekChats: weekResult?.[0]?.count || weekResult?.rows?.[0]?.count || 0,
          monthChats: monthResult?.[0]?.count || monthResult?.rows?.[0]?.count || 0,
          totalChats: allLogsResult?.[0]?.count || allLogsResult?.rows?.[0]?.count || 0
        }
      };
    } catch (e) {
      console.error("Error fetching logs:", e);
      return { logs: [], stats: { todayChats: 0, weekChats: 0, monthChats: 0, totalChats: 0 } };
    }
  },
  async deleteSession(sessionId) {
    if (!sessionId) return false;
    try {
      await db.delete(aiChatLogs).where(eq6(aiChatLogs.sessionId, sessionId));
      return true;
    } catch (e) {
      console.error("Error deleting session:", e);
      return false;
    }
  },
  /** Delete everything from the given visitors (falls back to session id for older logs). */
  async deleteVisitorsBulk(ids) {
    if (!ids || ids.length === 0) return false;
    await db.delete(aiChatLogs).where(or(inArray2(aiChatLogs.visitorId, ids), and2(isNull(aiChatLogs.visitorId), inArray2(aiChatLogs.sessionId, ids))));
    return true;
  },
  async deleteSessionsBulk(sessionIds) {
    if (!sessionIds || sessionIds.length === 0) return false;
    try {
      await db.delete(aiChatLogs).where(inArray2(aiChatLogs.sessionId, sessionIds));
      return true;
    } catch (e) {
      console.error("Error deleting bulk sessions:", e);
      return false;
    }
  },
  async chatCompletion(messages, location, res, sessionId, language = "en", visitorId) {
    const settings = await this.getSettings();
    if (!settings.isEnabled) {
      res.write('data: {"error": "AI Chat is currently disabled"}\n\n');
      res.end();
      return;
    }
    const apiKey = settings?.groqApiKey || settings?.groq_api_key || process.env.GROQ_API_KEY || DEFAULT_GROQ_KEY;
    if (!apiKey) {
      res.write('data: {"error": "Groq API Key not configured"}\n\n');
      res.end();
      return;
    }
    let models = [];
    try {
      models = JSON.parse(settings.groqModels || "[]");
    } catch (e) {
      models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"];
    }
    if (models.length === 0) models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"];
    const lastQuestion = String(messages.filter((m) => m?.role === "user").pop()?.content || "");
    const lang = detectLanguage(lastQuestion, language);
    const languageName = lang === "id" ? 'Bahasa Indonesia (casual but polite, use "kamu")' : "English";
    const emojiInstruction = `

[ANSWER RULES \u2014 follow strictly]
1. LANGUAGE: Reply ONLY in ${languageName}. Never mix languages.
2. LENGTH: Be brief. Default to 2\u20134 short sentences (max ~70 words). Use up to 5 bullet points only when listing things. Go longer only if the visitor asks for detail.
3. STRUCTURE: Lead with the direct answer in the first sentence. No greetings, no repeating the question, no filler ("Great question", "As an AI").
4. FORMAT: Plain Markdown only: **bold** for key names, "- " bullets, [links](url). No headings, no tables, no emojis except at most one.
5. FACTS: Use only the facts below. If something is unknown, say so in one sentence and suggest contacting Afdal (WhatsApp/email).
6. LINKS: When mentioning a case study, link it, e.g. [eDIC](https://afdalrdh.com/project/edic).
7. CLOSE: Optionally end with ONE short follow-up suggestion, only when genuinely useful.`;
    const activePersona = lang === "id" ? settings.personaPromptId || settings.personaPrompt : settings.personaPrompt || "";
    const activeKnowledgeBase = [lang === "id" ? settings.knowledgeBaseId : settings.knowledgeBase, lang === "id" ? settings.knowledgeBase : settings.knowledgeBaseId].filter(Boolean).join("\n\n");
    const siteKnowledge = await buildSiteKnowledge().catch(() => "");
    const combinedSystemPrompt = `[AI ROLE & PERSONA]
${activePersona}

[KNOWLEDGE BASE & FACTS]
${activeKnowledgeBase}

[LIVE PORTFOLIO DATA \u2014 always up to date, prefer this over older facts]
${siteKnowledge}

${settings.systemPrompt || ""}${emojiInstruction}`;
    const systemMessage = {
      role: "system",
      content: combinedSystemPrompt.trim()
    };
    const history = messages.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 4e3) }));
    const apiMessages = [systemMessage, ...history];
    let success = false;
    let fullResponse = "";
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    for (const model of models) {
      try {
        const response = await fetch(GROQ_API_URL, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model,
            messages: apiMessages,
            temperature: settings.temperature || 0.7,
            max_tokens: settings.maxTokens || 1024,
            stream: true
          })
        });
        if (response.status === 429) {
          console.log(`Model ${model} rate limited, trying next...`);
          continue;
        }
        if (!response.ok) {
          const error = await response.text();
          console.error(`Groq API error for ${model}:`, error);
          continue;
        }
        success = true;
        if (response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder("utf-8");
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            res.write(chunk);
            const lines = chunk.split("\n");
            for (const line of lines) {
              if (line.startsWith("data: ") && line.trim() !== "data: [DONE]") {
                try {
                  const parsed = JSON.parse(line.substring(6));
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) fullResponse += content;
                } catch (e) {
                }
              }
            }
          }
        }
        res.end();
        try {
          const userMessage = messages.filter((m) => m.role === "user").pop()?.content || "";
          const cleanResponse = fullResponse.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
          if (userMessage && cleanResponse) {
            await db.insert(aiChatLogs).values({
              sessionId: sessionId || null,
              visitorId: visitorId || sessionId || null,
              prompt: userMessage,
              response: cleanResponse,
              location: location || "Unknown"
            });
          }
        } catch (e) {
          console.error("Error saving chat log:", e);
        }
        break;
      } catch (error) {
        console.error(`Fetch error for ${model}:`, error);
        continue;
      }
    }
    if (!success) {
      res.write('data: {"error": "Bodal is busy right now. Please try again in a minute, or contact Afdal directly via WhatsApp or email."}\n\n');
      res.end();
    }
  }
};

// apps/api/src/routes/handler.ts
var handle = (fn, opts = {}) => async (req, res, _next) => {
  try {
    const data = await fn(req, res);
    if (res.headersSent) return;
    if (data === null || data === void 0) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    if (opts.cache) {
      res.setHeader("Cache-Control", `public, max-age=0, s-maxage=${opts.cache}, stale-while-revalidate=86400`);
    }
    res.json(data);
  } catch (error) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
    if (!res.headersSent) {
      const raw = String(error?.message || "");
      const message = raw && raw.length < 300 && !/failed query|select |insert |update |delete /i.test(raw) ? raw : "Internal server error";
      res.status(500).json({ error: message });
    }
  }
};

// apps/api/src/routes/publicRoutes.ts
var router = Router();
var CACHE = 60;
router.get("/site", handle(() => siteService.getPublicSite(), { cache: CACHE }));
router.get("/home", handle(async () => {
  const [home, projects2, craft, allCategories] = await Promise.all([
    homeService.getHomePage(),
    projectService.listPublicCards(),
    craftService.getPublicCraft().catch(() => ({ categories: [] })),
    craftService.listCategories().catch(() => [])
  ]);
  const craftPreview = craft.categories.flatMap((c) => c.items).filter((i) => i.imageUrl && !/\.gif$/i.test(i.imageUrl)).slice(0, 3).map((i) => ({ title: i.title, imageUrl: i.imageUrl }));
  const craftCount = craft.categories.reduce((n, c) => n + c.items.length, 0);
  const craftCategories2 = allCategories.map((cat) => {
    const items = craft.categories.find((c) => c.id === cat.id)?.items || [];
    return {
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      layout: cat.layout,
      count: items.length,
      images: items.filter((i) => i.imageUrl).slice(0, 3).map((i) => i.imageUrl)
    };
  });
  return { ...home, projects: projects2, craftPreview, craftCount, craftCategories: craftCategories2 };
}, { cache: CACHE }));
router.get("/about", handle(() => aboutService.getAboutPage(), { cache: CACHE }));
router.get("/projects", handle(() => projectService.listPublicCards(), { cache: CACHE }));
router.get("/projects/:slug", handle((req) => projectService.getPublicProject(String(req.params.slug)), { cache: CACHE }));
router.get("/craft", handle(() => craftService.getPublicCraft(), { cache: CACHE }));
router.get("/ai-chat/settings", handle(() => aiChatService.getPublicSettings(), { cache: CACHE }));
router.post("/ai-chat", async (req, res) => {
  try {
    const { messages, sessionId, visitorId, language } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "Messages array is required" });
      return;
    }
    const city = req.headers["x-vercel-ip-city"];
    const country = req.headers["x-vercel-ip-country"];
    const location = [city && decodeURIComponent(String(city)), country].filter(Boolean).join(", ") || "Unknown";
    await aiChatService.chatCompletion(messages, location, res, typeof sessionId === "string" ? sessionId.slice(0, 64) : void 0, language === "id" ? "id" : "en", typeof visitorId === "string" ? visitorId.slice(0, 64) : void 0);
  } catch (error) {
    console.error("Error in AI chat completion:", error);
    if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
    else res.end();
  }
});
var publicRoutes_default = router;

// apps/api/src/routes/adminRoutes.ts
import { Router as Router2 } from "express";

// apps/api/src/services/contactService.ts
import { eq as eq7 } from "drizzle-orm";
var contactService = {
  async getContactPage() {
    const [page] = await db.select().from(contactPage).limit(1);
    return page || { id: 0, whatsappNumber: "", defaultMessage: "", email: "", phone: "", location: "" };
  },
  async updateContactPage(data) {
    const [existing] = await db.select().from(contactPage).limit(1);
    const values = {
      whatsappNumber: (data.whatsappNumber || "").replace(/[^\d]/g, ""),
      defaultMessage: data.defaultMessage,
      email: data.email,
      phone: data.phone,
      location: data.location
    };
    if (existing) {
      await db.update(contactPage).set({ ...values, updatedAt: /* @__PURE__ */ new Date() }).where(eq7(contactPage.id, existing.id));
    } else {
      await db.insert(contactPage).values(values);
    }
    return this.getContactPage();
  }
};

// apps/api/src/routes/adminRoutes.ts
var router2 = Router2();
var id = (v) => Number(v);
router2.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
router2.get("/overview", handle(async () => {
  const [projects2, craft, categories, logs] = await Promise.all([
    projectService.listProjects(false),
    craftService.listItems(false),
    craftService.listCategories(),
    aiChatService.getLogs()
  ]);
  return {
    projects: { total: projects2.length, public: projects2.filter((p) => p.visibility === "public").length },
    craft: { total: craft.length, categories: categories.length },
    chats: logs.stats,
    recentChats: logs.logs.slice(0, 5),
    deployHookConfigured: Boolean(process.env.VERCEL_DEPLOY_HOOK_URL)
  };
}));
router2.post("/rebuild", handle(async () => {
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) throw new Error("VERCEL_DEPLOY_HOOK_URL is not set in the Vercel environment variables.");
  const r = await fetch(hook, { method: "POST" });
  if (!r.ok) throw new Error(`Deploy hook failed (${r.status})`);
  return { ok: true };
}));
router2.get("/settings", handle(async () => {
  const [settings, contact] = await Promise.all([siteService.getSettings(), contactService.getContactPage()]);
  return { settings, contact };
}));
router2.put("/settings", handle(async (req) => {
  const { settings, contact } = req.body || {};
  if (settings) await siteService.updateSettings(settings);
  if (contact) await contactService.updateContactPage(contact);
  const [s, c] = await Promise.all([siteService.getSettings(), contactService.getContactPage()]);
  return { settings: s, contact: c };
}));
router2.get("/home", handle(() => homeService.getHomePage()));
router2.put("/home", handle((req) => homeService.updateHomePage(req.body)));
router2.get("/about", handle(() => aboutService.getAboutPage()));
router2.put("/about", handle((req) => aboutService.updateAboutPage(req.body)));
router2.get("/contact", handle(() => contactService.getContactPage()));
router2.put("/contact", handle((req) => contactService.updateContactPage(req.body)));
router2.get("/projects", handle(() => projectService.listProjects(false)));
router2.post("/projects/reorder", handle(async (req) => {
  const { projectIds } = req.body || {};
  if (!Array.isArray(projectIds)) throw new Error("projectIds must be an array");
  await projectService.reorderProjects(projectIds);
  return { ok: true };
}));
router2.get("/projects/:id", handle((req) => projectService.getProjectById(id(String(req.params.id)))));
router2.post("/projects", handle(async (req, res) => {
  const p = await projectService.createProject(req.body);
  res.status(201);
  return p;
}));
router2.put("/projects/:id", handle((req) => projectService.updateProject(id(String(req.params.id)), req.body)));
router2.delete("/projects/:id", handle((req) => projectService.deleteProject(id(String(req.params.id)))));
router2.get("/craft", handle(async () => {
  const [categories, items] = await Promise.all([craftService.listCategories(), craftService.listItems(false)]);
  return { categories, items };
}));
router2.post("/craft/categories", handle((req) => craftService.createCategory(req.body)));
router2.post("/craft/categories/reorder", handle(async (req) => {
  await craftService.reorderCategories(req.body?.ids || []);
  return { ok: true };
}));
router2.put("/craft/categories/:id", handle((req) => craftService.updateCategory(id(String(req.params.id)), req.body)));
router2.delete("/craft/categories/:id", handle(async (req) => ({ ok: await craftService.deleteCategory(id(String(req.params.id))) })));
router2.post("/craft/items", handle((req) => craftService.createItem(req.body)));
router2.post("/craft/items/reorder", handle(async (req) => {
  await craftService.reorderItems(req.body?.ids || []);
  return { ok: true };
}));
router2.put("/craft/items/:id", handle((req) => craftService.updateItem(id(String(req.params.id)), req.body)));
router2.delete("/craft/items/:id", handle(async (req) => ({ ok: await craftService.deleteItem(id(String(req.params.id))) })));
router2.get("/ai-chat", handle(() => aiChatService.getSettings()));
router2.put("/ai-chat", handle((req) => aiChatService.updateSettings(req.body)));
router2.get("/ai-chat/logs", handle(() => aiChatService.getLogs()));
router2.delete("/ai-chat/logs/session/:sessionId", handle(async (req) => ({ ok: await aiChatService.deleteSession(String(req.params.sessionId)) })));
router2.post("/ai-chat/logs/visitors/bulk-delete", handle(async (req) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids)) throw new Error("ids must be an array");
  return { ok: await aiChatService.deleteVisitorsBulk(ids) };
}));
router2.post("/ai-chat/logs/sessions/bulk-delete", handle(async (req) => {
  const { sessionIds } = req.body || {};
  if (!Array.isArray(sessionIds)) throw new Error("sessionIds must be an array");
  return { ok: await aiChatService.deleteSessionsBulk(sessionIds) };
}));
var adminRoutes_default = router2;

// apps/api/src/app.ts
var app = express();
app.disable("x-powered-by");
var corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
app.use(cors({
  origin: corsOrigin,
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "X-Better-Auth-Token"],
  exposedHeaders: ["set-auth-token"]
}));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
app.use("/api", async (_req, _res, next) => {
  await ensureSchema();
  next();
});
app.all("/api/auth/*", toNodeHandler(auth));
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use("/api/admin", requireAuth, adminRoutes_default);
app.use("/api", publicRoutes_default);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});
var app_default = app;
export {
  app_default as default
};
