import { db } from '../db/index.js';
import { contactPage } from '../db/schema/contact.js';
import { eq } from 'drizzle-orm';

export const contactService = {
    async getContactPage() {
        const [page] = await db.select().from(contactPage).limit(1);
        return page || { id: 0, whatsappNumber: '', defaultMessage: '', email: '', phone: '', location: '' };
    },

    async updateContactPage(data: {
        whatsappNumber?: string;
        defaultMessage?: string;
        email?: string;
        phone?: string;
        location?: string;
    }) {
        const [existing] = await db.select().from(contactPage).limit(1);
        const values = {
            whatsappNumber: (data.whatsappNumber || '').replace(/[^\d]/g, ''),
            defaultMessage: data.defaultMessage,
            email: data.email,
            phone: data.phone,
            location: data.location,
        };
        if (existing) {
            await db.update(contactPage).set({ ...values, updatedAt: new Date() }).where(eq(contactPage.id, existing.id));
        } else {
            await db.insert(contactPage).values(values);
        }
        return this.getContactPage();
    },
};
