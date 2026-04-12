import { db } from './database';
import { Borrower } from '../../types';
import * as Crypto from 'expo-crypto';

export function getAllBorrowers(search = ''): Borrower[] {
    const query = search
        ? `SELECT * FROM borrowers 
       WHERE name LIKE ? OR email LIKE ? OR book_title LIKE ? OR phone LIKE ?
       ORDER BY issued_date DESC`
        : `SELECT * FROM borrowers ORDER BY issued_date DESC`;
    const params = search
        ? [`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`]
        : [];
    const rows = db.getAllSync(query, params);
    return rows.map(rowToBorrower);
}

export function getBorrowerById(id: string): Borrower | null {
    const row = db.getFirstSync(`SELECT * FROM borrowers WHERE id = ?`, [id]);
    return row ? rowToBorrower(row) : null;
}

export function insertBorrower(borrower: Omit<Borrower, 'id'>): Borrower {
    const id = Crypto.randomUUID();
    db.runSync(
        `INSERT INTO borrowers (
      id, name, email, phone, image_uri, book_id, book_title,
      issued_date, due_date, condition_on_collection,
      condition_on_return, returned_at, email_sent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id,
            borrower.name,
            borrower.email,
            borrower.phone,
            borrower.imageUri,
            borrower.bookId,
            borrower.bookTitle,
            borrower.issuedDate,
            borrower.dueDate,
            borrower.conditionOnCollection,
            borrower.conditionOnReturn,
            borrower.returnedAt,
            borrower.emailSent ? 1 : 0,
        ]
    );
    return { id, ...borrower };
}

export function updateBorrower(id: string, updates: Partial<Borrower>) {
    const columnMap: Record<string, string> = {
        name: 'name',
        email: 'email',
        phone: 'phone',
        imageUri: 'image_uri',
        bookId: 'book_id',
        bookTitle: 'book_title',
        issuedDate: 'issued_date',
        dueDate: 'due_date',
        conditionOnCollection: 'condition_on_collection',
        conditionOnReturn: 'condition_on_return',
        returnedAt: 'returned_at',
        emailSent: 'email_sent',
    };

    const entries = Object.entries(updates);
    const fields = entries.map(([key]) => `${columnMap[key]} = ?`).join(', ');
    const values = entries.map(([key, val]) =>
        key === 'emailSent' ? (val ? 1 : 0) : val
    );

    db.runSync(`UPDATE borrowers SET ${fields} WHERE id = ?`, [...values, id]);
}

export function deleteBorrower(id: string) {
    db.runSync(`DELETE FROM borrowers WHERE id = ?`, [id]);
}

export function getActiveBorrowers(): Borrower[] {
    const rows = db.getAllSync(
        `SELECT * FROM borrowers WHERE returned_at IS NULL ORDER BY due_date ASC`
    );
    return rows.map(rowToBorrower);
}

export function getOverdueBorrowers(): Borrower[] {
    const now = new Date().toISOString();
    const rows = db.getAllSync(
        `SELECT * FROM borrowers 
     WHERE returned_at IS NULL AND due_date < ? AND email_sent = 0
     ORDER BY due_date ASC`,
        [now]
    );
    return rows.map(rowToBorrower);
}

// Maps a raw SQLite row to a typed Borrower object
function rowToBorrower(row: any): Borrower {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        imageUri: row.image_uri,
        bookId: row.book_id,
        bookTitle: row.book_title,
        issuedDate: row.issued_date,
        dueDate: row.due_date,
        conditionOnCollection: row.condition_on_collection,
        conditionOnReturn: row.condition_on_return,
        returnedAt: row.returned_at,
        emailSent: row.email_sent === 1,
    };
}