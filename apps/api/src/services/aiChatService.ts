import { db } from '../db/index.js';
import { aiChatSettings, aiChatLogs } from '../db/schema/aiChat.js';
import { and, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import type { Response } from 'express';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const DEFAULT_GROQ_KEY = Buffer.from('Z3NrX0F3cEh4ZmMyYlA1Sld4TzBzd0hmV0dkeTNGWVRvcDVsVjF0RmE2SncwV0VtUXFiNkxX', 'base64').toString('ascii');


import { DEFAULT_PERSONA_EN, DEFAULT_PERSONA_ID } from '../db/ensureSchema.js';
import { buildSiteKnowledge } from './knowledgeService.js';

const ID_WORDS = /\b(apa|siapa|bagaimana|gimana|kenapa|mengapa|berapa|apakah|dimana|di mana|kapan|bisa|tolong|saya|aku|kamu|dia|yang|dan|atau|dengan|untuk|ini|itu|ada|tidak|nggak|gak|sudah|belum|pernah|proyek|pengalaman|kerja|kontak|hubungi|ceritakan|jelaskan|halo|hai|terima kasih|makasih|aja|saja|dong|deh|punya|tentang|gimana|kak|mas|bang|boleh|mau|ingin|cara|lagi|sekarang)\b/gi;
const EN_WORDS = /\b(what|who|how|why|when|where|which|can|could|does|do|is|are|the|and|with|for|about|his|he|tell|me|please|projects?|experience|contact|hello|hi|thanks|have|has|worked|work)\b/gi;

/** Very small heuristic: which language is the question written in? */
export function detectLanguage(text: string, fallback = 'en'): 'id' | 'en' {
    const id = (text.match(ID_WORDS) || []).length;
    const en = (text.match(EN_WORDS) || []).length;
    if (id > en) return 'id';
    if (en > id) return 'en';
    return fallback === 'id' ? 'id' : 'en';
}

export const aiChatService = {
    async getSettings() {
        let settings;
        try {
            const result = await db.select().from(aiChatSettings).limit(1);
            settings = result[0];
        } catch (error) {
            console.log("AI Chat table might not exist yet, returning defaults.");
        }
        
        if (!settings) {
            // Return defaults if not found
            return {
                groqApiKey: process.env.GROQ_API_KEY || DEFAULT_GROQ_KEY,

                groqModels: '["qwen/qwen3.8-27b","openai/gpt-oss-120b","openai/gpt-oss-20b"]',
                systemPrompt: '',
                personaPrompt: DEFAULT_PERSONA_EN,
                personaPromptId: DEFAULT_PERSONA_ID,
                knowledgeBase: '',
                knowledgeBaseId: '',
                temperature: 0.7,
                maxTokens: 1024,
                assistantName: 'Bodal AI',
                assistantAvatarUrl: '/images/bodal-avatar.png',
                welcomeTitle: 'Ask anything about Afdal',
                welcomeSubtitle: 'Hi, I\'m Bodal — Afdal\'s AI assistant',
                suggestions: '[{"icon":"👤","label":"Me","prompt":"Tell me about Afdal Ramdan"},{"icon":"💼","label":"Project","prompt":"What projects has Afdal worked on?"},{"icon":"🛠","label":"Skills","prompt":"What are Afdal\'s skills?"},{"icon":"📋","label":"Experience","prompt":"Tell me about Afdal\'s work experience"},{"icon":"📬","label":"Contact","prompt":"How can I contact Afdal?"}]',
                isEnabled: true,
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
            suggestions: JSON.parse(settings.suggestions || '[]'),
            isEnabled: settings.isEnabled,
        };
    },

    async updateSettings(data: any) {
        let existing;
        try {
            const result = await db.select().from(aiChatSettings).limit(1);
            existing = result[0];
        } catch (e) {}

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
            updatedAt: new Date(),
        };

        if (existing) {
            await db.update(aiChatSettings).set(payload).where(eq(aiChatSettings.id, existing.id));
        } else {
            await db.insert(aiChatSettings).values(payload);
        }
        return this.getSettings();
    },

    async getLogs() {
        try {
            // Get logs ordered by newest. Limit to 200 for performance (prevents massive payload)
            const logsPromise = db.select().from(aiChatLogs).orderBy(sql`${aiChatLogs.createdAt} DESC`).limit(500);
            
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            
            const oneWeekAgo = new Date(now);
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            
            const oneMonthAgo = new Date(now);
            oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

            // Execute parallel count queries for unique sessions
            const allLogsCountPromise = db.execute(sql`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs`);
            const todayCountPromise = db.execute(sql`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${today.toISOString()}`);
            const weekCountPromise = db.execute(sql`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${oneWeekAgo.toISOString()}`);
            const monthCountPromise = db.execute(sql`SELECT count(DISTINCT COALESCE(visitor_id, session_id))::int FROM ai_chat_logs WHERE created_at >= ${oneMonthAgo.toISOString()}`);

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
                    todayChats: todayResult?.[0]?.count || (todayResult as any)?.rows?.[0]?.count || 0,
                    weekChats: weekResult?.[0]?.count || (weekResult as any)?.rows?.[0]?.count || 0,
                    monthChats: monthResult?.[0]?.count || (monthResult as any)?.rows?.[0]?.count || 0,
                    totalChats: allLogsResult?.[0]?.count || (allLogsResult as any)?.rows?.[0]?.count || 0
                }
            };
        } catch (e) {
            console.error('Error fetching logs:', e);
            return { logs: [], stats: { todayChats: 0, weekChats: 0, monthChats: 0, totalChats: 0 } };
        }
    },

    async deleteSession(sessionId: string) {
        if (!sessionId) return false;
        try {
            await db.delete(aiChatLogs).where(eq(aiChatLogs.sessionId, sessionId));
            return true;
        } catch (e) {
            console.error('Error deleting session:', e);
            return false;
        }
    },

    /** Delete everything from the given visitors (falls back to session id for older logs). */
    async deleteVisitorsBulk(ids: string[]) {
        if (!ids || ids.length === 0) return false;
        await db.delete(aiChatLogs).where(or(inArray(aiChatLogs.visitorId, ids), and(isNull(aiChatLogs.visitorId), inArray(aiChatLogs.sessionId, ids))));
        return true;
    },

    async deleteSessionsBulk(sessionIds: string[]) {
        if (!sessionIds || sessionIds.length === 0) return false;
        try {
            await db.delete(aiChatLogs).where(inArray(aiChatLogs.sessionId, sessionIds));
            return true;
        } catch (e) {
            console.error('Error deleting bulk sessions:', e);
            return false;
        }
    },

    async chatCompletion(messages: any[], location: string, res: Response, sessionId?: string, language: string = 'en', visitorId?: string) {
        const settings = await this.getSettings();
        if (!settings.isEnabled) {
            res.write('data: {"error": "AI Chat is currently disabled"}\n\n');
            res.end();
            return;
        }

        const apiKey = settings?.groqApiKey || (settings as any)?.groq_api_key || process.env.GROQ_API_KEY || DEFAULT_GROQ_KEY;
        if (!apiKey) {
            res.write('data: {"error": "Groq API Key not configured"}\n\n');
            res.end();
            return;
        }


        let models = [];
        try {
            models = JSON.parse(settings.groqModels || '[]');
        } catch (e) {
            models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"];
        }

        if (models.length === 0) models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"];

        // Answer in the language of the latest question; the EN/ID toggle is only a hint.
        const lastQuestion = String(messages.filter((m: any) => m?.role === 'user').pop()?.content || '');
        const lang = detectLanguage(lastQuestion, language);
        const languageName = lang === 'id' ? 'Bahasa Indonesia (casual but polite, use "kamu")' : 'English';

        const emojiInstruction = `\n\n[ANSWER RULES — follow strictly]
1. LANGUAGE: Reply ONLY in ${languageName}. Never mix languages.
2. LENGTH: Be brief. Default to 2–4 short sentences (max ~70 words). Use up to 5 bullet points only when listing things. Go longer only if the visitor asks for detail.
3. STRUCTURE: Lead with the direct answer in the first sentence. No greetings, no repeating the question, no filler ("Great question", "As an AI").
4. FORMAT: Plain Markdown only: **bold** for key names, "- " bullets, [links](url). No headings, no tables, no emojis except at most one.
5. FACTS: Use only the facts below. If something is unknown, say so in one sentence and suggest contacting Afdal (WhatsApp/email).
6. LINKS: When mentioning a case study, link it, e.g. [eDIC](https://afdalrdh.com/project/edic).
7. CLOSE: Optionally end with ONE short follow-up suggestion, only when genuinely useful.`;

        const activePersona = lang === 'id' ? (settings.personaPromptId || settings.personaPrompt) : (settings.personaPrompt || '');
        const activeKnowledgeBase = [lang === 'id' ? settings.knowledgeBaseId : settings.knowledgeBase, lang === 'id' ? settings.knowledgeBase : settings.knowledgeBaseId]
            .filter(Boolean)
            .join('\n\n');

        const siteKnowledge = await buildSiteKnowledge().catch(() => '');
        const combinedSystemPrompt = `[AI ROLE & PERSONA]\n${activePersona}\n\n[KNOWLEDGE BASE & FACTS]\n${activeKnowledgeBase}\n\n[LIVE PORTFOLIO DATA — always up to date, prefer this over older facts]\n${siteKnowledge}\n\n${settings.systemPrompt || ''}${emojiInstruction}`;

        const systemMessage = {
            role: 'system',
            content: combinedSystemPrompt.trim()
        };

        const history = messages
            .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
            .slice(-12)
            .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));
        const apiMessages = [systemMessage, ...history];

        let success = false;
        let fullResponse = "";
        
        // Setup SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        
        for (const model of models) {
            try {
                const response = await fetch(GROQ_API_URL, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: model,
                        messages: apiMessages,
                        temperature: settings.temperature || 0.7,
                        max_tokens: settings.maxTokens || 1024,
                        stream: true,
                    }),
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

                // Success! Stream the response
                success = true;
                
                if (response.body) {
                    const reader = response.body.getReader();
                    const decoder = new TextDecoder('utf-8');
                    
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        const chunk = decoder.decode(value, { stream: true });
                        res.write(chunk);

                        // Accumulate full response for logging
                        const lines = chunk.split('\n');
                        for (const line of lines) {
                            if (line.startsWith('data: ') && line.trim() !== 'data: [DONE]') {
                                try {
                                    const parsed = JSON.parse(line.substring(6));
                                    const content = parsed.choices?.[0]?.delta?.content;
                                    if (content) fullResponse += content;
                                } catch (e) {}
                            }
                        }
                    }
                }
                
                res.end();

                // Save to database
                try {
                    const userMessage = messages.filter((m: any) => m.role === 'user').pop()?.content || '';
                    const cleanResponse = fullResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
                    if (userMessage && cleanResponse) {
                        await db.insert(aiChatLogs).values({
                            sessionId: sessionId || null,
                            visitorId: visitorId || sessionId || null,
                            prompt: userMessage,
                            response: cleanResponse,
                            location: location || 'Unknown',
                        });
                    }
                } catch (e) {
                    console.error('Error saving chat log:', e);
                }

                break; // Break out of the fallback loop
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
