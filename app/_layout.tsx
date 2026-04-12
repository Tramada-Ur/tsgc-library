import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initDatabase } from '../lib/db/database';
import { ensureImageDir } from '../lib/imageStorage';

export default function RootLayout() {
    useEffect(() => {
        initDatabase();
        ensureImageDir();
    }, []);

    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="book/add" options={{ title: 'Add Book', headerTintColor: '#f97316' }} />
            <Stack.Screen name="book/[id]" options={{ title: 'Book Details', headerTintColor: '#f97316' }} />
            <Stack.Screen name="borrower/add" options={{ title: 'Add Borrower', headerTintColor: '#f97316' }} />
            <Stack.Screen name="borrower/[id]" options={{ title: 'Borrower Details', headerTintColor: '#f97316' }} />
        </Stack>
    );
}