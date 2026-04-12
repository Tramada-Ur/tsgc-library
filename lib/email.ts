import { Borrower } from '../types';
import { updateBorrower } from './db/borrowers';

const RESEND_API_KEY = process.env.EXPO_PUBLIC_RESEND_API_KEY!;
const FROM_EMAIL = 'library@tsgc.org'; // must be a verified Resend domain

export async function sendOverdueReminder(borrower: {
    name: string;
    email: string;
    bookTitle: string;
    dueDate: string;
}) {
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from: FROM_EMAIL,
            to: borrower.email,
            subject: `Reminder: Please return "${borrower.bookTitle}"`,
            html: `
        <p>Hi ${borrower.name},</p>
        <p>This is a friendly reminder that the book <strong>${borrower.bookTitle}</strong>
        you borrowed from the TSGC Library was due on <strong>${borrower.dueDate}</strong>.</p>
        <p>Please return it at your earliest convenience. Thank you!</p>
        <p>— TSGC Library</p>
      `,
        }),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
    }
}

// Call this once on app launch — checks all unreturned borrowers past 4 weeks
export async function checkAndSendReminders(borrowers: Borrower[]) {
    const now = new Date();
    for (const b of borrowers) {
        if (b.returnedAt || b.emailSent) continue;
        const due = new Date(b.dueDate);
        if (now >= due) {
            try {
                await sendOverdueReminder({
                    name: b.name,
                    email: b.email,
                    bookTitle: b.bookTitle,
                    dueDate: due.toLocaleDateString(),
                });
                // Mark email sent in DB
                updateBorrower(b.id, { emailSent: true });
            } catch (e) {
                console.warn('Email failed for', b.email, e);
            }
        }
    }
}