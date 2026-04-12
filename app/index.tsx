import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Header } from '../components/ui/Header';
import { SearchBar } from '../components/ui/SearchBar';
import { TabToggle } from '../components/ui/TabToggle';
import { BookCard } from '../components/ui/BookCard';
import { BorrowerCard } from '../components/ui/BorrowerCard';
import { FAB } from '../components/ui/FAB';
import { EmptyState } from '../components/ui/EmptyState';
import { getAllBooks } from '../lib/db/books';
import { getAllBorrowers } from '../lib/db/borrowers';
import { checkAndSendReminders } from '../lib/email';
import { Book, Borrower } from '../types';

type Tab = 'inventory' | 'borrowers';
type ListItem = Book | Borrower;

export default function HomeScreen() {
    const [tab, setTab] = useState<Tab>('inventory');
    const [search, setSearch] = useState('');
    const [books, setBooks] = useState<Book[]>([]);
    const [borrowers, setBorrowers] = useState<Borrower[]>([]);

    const refresh = useCallback(() => {
        setBooks(getAllBooks(search));
        const allBorrowers = getAllBorrowers(search);
        setBorrowers(allBorrowers);
        checkAndSendReminders(allBorrowers);
    }, [search]);

    useFocusEffect(refresh);
    useEffect(() => { refresh(); }, [search]);

    const listData: ListItem[] = tab === 'inventory' ? books : borrowers;

    return (
        <View style={styles.container}>
            <Header />
            <SearchBar value={search} onChangeText={setSearch} />
            <TabToggle active={tab} onChange={setTab} />

            <FlatList<ListItem>
                data={listData}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) =>
                    tab === 'inventory'
                        ? <BookCard book={item as Book} />
                        : <BorrowerCard borrower={item as Borrower} />
                }
                ListEmptyComponent={
                    <EmptyState
                        message={tab === 'inventory' ? 'No books yet' : 'No borrowers yet'}
                    />
                }
                contentContainerStyle={styles.listContent}
            />

            <FAB
                label={tab === 'inventory' ? 'ADD BOOK' : 'ADD BORROWER'}
                href={tab === 'inventory' ? '/book/add' : '/borrower/add'}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    listContent: {
        paddingTop: 12,
        paddingBottom: 100,
    },
});