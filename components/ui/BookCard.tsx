import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Book } from '../../types';
import { useRouter } from 'expo-router';

export function BookCard({ book }: { book: Book }) {
    const router = useRouter();
    const available = book.pcsTotal - book.pcsBorrowed;

    return (
        <TouchableOpacity
            onPress={() => router.push(`/book/${book.id}`)}
            style={styles.card}
        >
            {book.imageUri ? (
                <Image source={{ uri: book.imageUri }} style={styles.cover} />
            ) : (
                <View style={styles.coverPlaceholder}>
                    <Text style={styles.coverEmoji}>📚</Text>
                </View>
            )}
            <View style={styles.info}>
                <Row label="Book Name:" value={book.title} />
                <Row label="Author:" value={book.author} />
                <Row label="Pcs Total:" value={String(book.pcsTotal)} />
                <Row label="No. Borrowed:" value={String(book.pcsBorrowed)} />
                <Row label="Added:" value={new Date(book.addedAt).toLocaleDateString()} />
            </View>
        </TouchableOpacity>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 12,
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#f3f4f6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    cover: {
        width: 64,
        height: 80,
        borderRadius: 8,
        marginRight: 12,
    },
    coverPlaceholder: {
        width: 64,
        height: 80,
        borderRadius: 8,
        backgroundColor: '#ffedd5',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    coverEmoji: {
        fontSize: 24,
        color: '#fb923c',
    },
    info: {
        flex: 1,
        justifyContent: 'center',
        gap: 4,
    },
    row: {
        flexDirection: 'row',
    },
    rowLabel: {
        color: '#6b7280',
        fontSize: 12,
        width: 96,
    },
    rowValue: {
        color: '#1f2937',
        fontSize: 12,
        fontWeight: '500',
        flex: 1,
    },
});