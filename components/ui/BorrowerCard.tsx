import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Borrower } from '../../types';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export function BorrowerCard({ borrower }: { borrower: Borrower }) {
    const router = useRouter();
    const isOverdue = !borrower.returnedAt && new Date() > new Date(borrower.dueDate);

    return (
        <TouchableOpacity
            onPress={() => router.push(`/borrower/${borrower.id}`)}
            style={[styles.card, isOverdue && styles.cardOverdue]}
        >
            {/* Avatar */}
            {borrower.imageUri ? (
                <Image source={{ uri: borrower.imageUri }} style={styles.avatar} />
            ) : (
                <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarEmoji}>👤</Text>
                </View>
            )}

            {/* Info */}
            <View style={styles.info}>
                <Text style={styles.name}>{borrower.name}</Text>
                <Row label="Borrowed:" value={borrower.bookTitle} />
                <View style={styles.dateRow}>
                    <Row label="Issued:" value={new Date(borrower.issuedDate).toLocaleDateString()} />
                    <Row label="Is Due:" value={new Date(borrower.dueDate).toLocaleDateString()} />
                </View>
                <Row label="Email:" value={borrower.email} />
                <Row label="Phone:" value={borrower.phone} />
                <Row label="Condition:" value={borrower.conditionOnCollection} />
            </View>

            {/* Overdue / reminder icon */}
            <View style={styles.iconCol}>
                <Ionicons
                    name="alarm"
                    size={24}
                    color={isOverdue ? '#ef4444' : '#f97316'}
                />
                {isOverdue && (
                    <Text style={styles.overdueLabel}>OVERDUE</Text>
                )}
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
    cardOverdue: {
        borderColor: '#fca5a5',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        marginRight: 12,
    },
    avatarPlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#ffedd5',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarEmoji: {
        fontSize: 24,
    },
    info: {
        flex: 1,
        justifyContent: 'center',
        gap: 4,
    },
    name: {
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 2,
    },
    dateRow: {
        flexDirection: 'row',
        gap: 16,
    },
    row: {
        flexDirection: 'row',
    },
    rowLabel: {
        color: '#6b7280',
        fontSize: 12,
        width: 64,
    },
    rowValue: {
        color: '#1f2937',
        fontSize: 12,
        fontWeight: '500',
        flex: 1,
    },
    iconCol: {
        alignItems: 'flex-end',
        justifyContent: 'flex-start',
    },
    overdueLabel: {
        color: '#f87171',
        fontSize: 9,
        marginTop: 4,
    },
});