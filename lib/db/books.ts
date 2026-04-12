import { db } from './database';
import { Book } from '../../types';
import * as Crypto from 'expo-crypto';

export function getAllBooks(search = ''): Book[] {
    const query = search
        ? `SELECT * FROM books WHERE title LIKE ? OR author LIKE ? ORDER BY added_at DESC`
        : `SELECT * FROM books ORDER BY added_at DESC`;
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const rows = db.getAllSync(query, params);
    return rows.map(rowToBook);
}
export function getBookById(id: string): Book | null {
    const row = db.getFirstSync(`SELECT * FROM books WHERE id = ?`, [id]);
    return row ? rowToBook(row) : null;
}

export function insertBook(book: Omit<Book, 'id' | 'addedAt'>): Book {
    const id = Crypto.randomUUID();
    const addedAt = new Date().toISOString();
    db.runSync(
        `INSERT INTO books (id, title, author, pcs_total, pcs_borrowed, image_uri, added_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, book.title, book.author, book.pcsTotal, book.pcsBorrowed, book.imageUri, addedAt]
    );
    return { id, addedAt, ...book };
}

export function updateBook(id: string, updates: Partial<Book>) {
    const fields = Object.entries(updates)
        .map(([key]) => `${toSnake(key)} = ?`)
        .join(', ');
    db.runSync(
        `UPDATE books SET ${fields} WHERE id = ?`,
        [...Object.values(updates), id]
    );
}

export function deleteBook(id: string) {
    db.runSync(`DELETE FROM books WHERE id = ?`, [id]);
}

function rowToBook(row: any): Book {
    return {
        id: row.id,
        title: row.title,
        author: row.author,
        pcsTotal: row.pcs_total,
        pcsBorrowed: row.pcs_borrowed,
        imageUri: row.image_uri,
        addedAt: row.added_at,
    };
}

function toSnake(camel: string) {
    return camel.replace(/[A-Z]/g, l => `_${l.toLowerCase()}`);
}