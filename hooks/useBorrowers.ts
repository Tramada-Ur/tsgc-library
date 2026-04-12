import { useState, useCallback, useEffect } from 'react';
import { Borrower } from '../types';
import {
    getAllBorrowers,
    getBorrowerById,
    insertBorrower,
    updateBorrower,
    deleteBorrower,
    getActiveBorrowers,
    getOverdueBorrowers,
} from '../lib/db/borrowers';
import { getBookById, updateBook } from '../lib/db/books';
import { cancelAllBorrowerNotifications, scheduleOverdueNotification, scheduleDueNotification } from '../lib/notifications';
import { checkAndSendReminders } from '../lib/email';

interface UseBorrowersReturn {
    borrowers: Borrower[];
    loading: boolean;
    search: string;
    setSearch: (s: string) => void;
    refresh: () => void;
    addBorrower: (borrower: Omit<Borrower, 'id'>) => Borrower | null;
    editBorrower: (id: string, updates: Partial<Borrower>) => void;
    returnBook: (borrowerId: string, conditionOnReturn: 'Good' | 'Fair' | 'Poor') => void;
    removeBorrower: (id: string) => void;
    getBorrower: (id: string) => Borrower | null;
    overdueCount: number;
}

export function useBorrowers(): UseBorrowersReturn {
    const [borrowers, setBorrowers] = useState<Borrower[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [overdueCount, setOverdueCount] = useState(0);

    const refresh = useCallback(() => {
        setLoading(true);
        try {
            const data = getAllBorrowers(search);
            setBorrowers(data);

            // Update overdue count (unreturned + past due date)
            const overdue = data.filter(
                (b) => !b.returnedAt && new Date() > new Date(b.dueDate)
            );
            setOverdueCount(overdue.length);
        } catch (e) {
            console.error('useBorrowers refresh error:', e);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    // Add a new borrower and schedule their due notification
    const addBorrower = useCallback(
        (borrower: Omit<Borrower, 'id'>): Borrower | null => {
            const book = getBookById(borrower.bookId);
            if (!book) return null;

            // Guard: check availability
            if (book.pcsTotal - book.pcsBorrowed <= 0) return null;

            const newBorrower = insertBorrower(borrower);

            // Increment borrowed count on the book
            updateBook(book.id, { pcsBorrowed: book.pcsBorrowed + 1 });

            // Schedule due date notification
            scheduleDueNotification(newBorrower).catch(console.warn);

            refresh();
            return newBorrower;
        },
        [refresh]
    );

    const editBorrower = useCallback(
        (id: string, updates: Partial<Borrower>) => {
            updateBorrower(id, updates);
            refresh();
        },
        [refresh]
    );

    // Dedicated return flow — handles all side effects cleanly
    const returnBook = useCallback(
        (borrowerId: string, conditionOnReturn: 'Good' | 'Fair' | 'Poor') => {
            const borrower = getBorrowerById(borrowerId);
            if (!borrower || borrower.returnedAt) return;

            // Mark as returned
            updateBorrower(borrowerId, {
                returnedAt: new Date().toISOString(),
                conditionOnReturn,
            });

            // Decrement book's borrowed count
            const book = getBookById(borrower.bookId);
            if (book && book.pcsBorrowed > 0) {
                updateBook(book.id, { pcsBorrowed: book.pcsBorrowed - 1 });
            }

            // Cancel any pending notifications for this borrower
            cancelAllBorrowerNotifications(borrowerId).catch(console.warn);

            refresh();
        },
        [refresh]
    );

    const removeBorrower = useCallback(
        (id: string) => {
            const borrower = getBorrowerById(id);

            // If not yet returned, fix the book count before deleting
            if (borrower && !borrower.returnedAt) {
                const book = getBookById(borrower.bookId);
                if (book && book.pcsBorrowed > 0) {
                    updateBook(book.id, { pcsBorrowed: book.pcsBorrowed - 1 });
                }
                cancelAllBorrowerNotifications(id).catch(console.warn);
            }

            deleteBorrower(id);
            refresh();
        },
        [refresh]
    );

    const getBorrower = useCallback((id: string): Borrower | null => {
        return getBorrowerById(id);
    }, []);

    return {
        borrowers,
        loading,
        search,
        setSearch,
        refresh,
        addBorrower,
        editBorrower,
        returnBook,
        removeBorrower,
        getBorrower,
        overdueCount,
    };
}