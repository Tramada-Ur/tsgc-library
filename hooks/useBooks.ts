import { useState, useCallback, useEffect } from 'react';
import { Book } from '../types';
import {
    getAllBooks,
    getBookById,
    insertBook,
    updateBook,
    deleteBook,
} from '../lib/db/books';

interface UseBooksReturn {
    books: Book[];
    loading: boolean;
    search: string;
    setSearch: (s: string) => void;
    refresh: () => void;
    addBook: (book: Omit<Book, 'id' | 'addedAt'>) => Book;
    editBook: (id: string, updates: Partial<Book>) => void;
    removeBook: (id: string) => void;
    getBook: (id: string) => Book | null;
}

export function useBooks(): UseBooksReturn {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const refresh = useCallback(() => {
        setLoading(true);
        try {
            const data = getAllBooks(search);
            setBooks(data);
        } catch (e) {
            console.error('useBooks refresh error:', e);
        } finally {
            setLoading(false);
        }
    }, [search]);

    // Re-fetch whenever search changes
    useEffect(() => {
        refresh();
    }, [refresh]);

    const addBook = useCallback(
        (book: Omit<Book, 'id' | 'addedAt'>): Book => {
            const newBook = insertBook(book);
            refresh();
            return newBook;
        },
        [refresh]
    );

    const editBook = useCallback(
        (id: string, updates: Partial<Book>) => {
            updateBook(id, updates);
            refresh();
        },
        [refresh]
    );

    const removeBook = useCallback(
        (id: string) => {
            deleteBook(id);
            refresh();
        },
        [refresh]
    );

    const getBook = useCallback((id: string): Book | null => {
        return getBookById(id);
    }, []);

    return {
        books,
        loading,
        search,
        setSearch,
        refresh,
        addBook,
        editBook,
        removeBook,
        getBook,
    };
}