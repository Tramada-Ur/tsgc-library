import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    Alert,
    StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Borrower } from '../../types';
import { getBorrowerById, deleteBorrower } from '../../lib/db/borrowers';
import { getBookById, updateBook } from '../../lib/db/books';
import { deleteImage } from '../../lib/imageStorage';
import { cancelAllBorrowerNotifications } from '../../lib/notifications';
import { BorrowerFormModal } from '../../components/modals/BorrowerFormModal';

export default function BorrowerDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    const [borrower, setBorrower] = useState<Borrower | null>(null);
    const [editModalVisible, setEditModalVisible] = useState(false);

    const load = useCallback(() => {
        if (!id) return;
        const found = getBorrowerById(id);
        if (!found) {
            router.back();
            return;
        }
        setBorrower(found);
    }, [id]);

    useFocusEffect(load);
    useEffect(() => { load(); }, []);

    const handleDelete = () => {
        if (!borrower) return;

        Alert.alert(
            'Delete Record',
            `Are you sure you want to delete ${borrower.name}'s borrowing record?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (!borrower.returnedAt) {
                            const book = getBookById(borrower.bookId);
                            if (book && book.pcsBorrowed > 0) {
                                updateBook(book.id, { pcsBorrowed: book.pcsBorrowed - 1 });
                            }
                            await cancelAllBorrowerNotifications(borrower.id);
                        }
                        if (borrower.imageUri) await deleteImage(borrower.imageUri);
                        deleteBorrower(borrower.id);
                        router.back();
                    },
                },
            ]
        );
    };

    if (!borrower) return null;

    const isOverdue = !borrower.returnedAt && new Date() > new Date(borrower.dueDate);
    const isReturned = !!borrower.returnedAt;

    const daysOverdue = isOverdue
        ? Math.floor(
            (new Date().getTime() - new Date(borrower.dueDate).getTime()) /
            (1000 * 60 * 60 * 24)
        )
        : 0;

    const pillBg = isReturned ? '#dcfce7' : isOverdue ? '#fee2e2' : '#ffedd5';
    const pillTextColor = isReturned ? '#16a34a' : isOverdue ? '#ef4444' : '#ea580c';
    const pillLabel = isReturned
        ? '✓ Returned'
        : isOverdue
            ? `⚠ Overdue by ${daysOverdue} day${daysOverdue !== 1 ? 's' : ''}`
            : '📖 Currently Borrowing';

    return (
        <>
            <ScrollView style={styles.container}>
                {/* Hero */}
                <View style={styles.hero}>
                    {borrower.imageUri ? (
                        <Image
                            source={{ uri: borrower.imageUri }}
                            style={styles.avatar}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person-outline" size={40} color="#fb923c" />
                        </View>
                    )}

                    <Text style={styles.borrowerName}>{borrower.name}</Text>
                    <Text style={styles.borrowerEmail}>{borrower.email}</Text>
                    <Text style={styles.borrowerPhone}>{borrower.phone}</Text>

                    <View style={[styles.statusPill, { backgroundColor: pillBg }]}>
                        <Text style={[styles.statusText, { color: pillTextColor }]}>
                            {pillLabel}
                        </Text>
                    </View>
                </View>

                {/* Borrow Details */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Borrow Details</Text>
                    <DetailRow label="Book" value={borrower.bookTitle} />
                    <DetailRow
                        label="Date Issued"
                        value={new Date(borrower.issuedDate).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'long', year: 'numeric',
                        })}
                    />
                    <DetailRow
                        label="Due Date"
                        value={new Date(borrower.dueDate).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'long', year: 'numeric',
                        })}
                    />
                    {isReturned && borrower.returnedAt && (
                        <DetailRow
                            label="Returned On"
                            value={new Date(borrower.returnedAt).toLocaleDateString('en-GB', {
                                day: 'numeric', month: 'long', year: 'numeric',
                            })}
                        />
                    )}
                    <DetailRow label="Condition (Collected)" value={borrower.conditionOnCollection} />
                    {borrower.conditionOnReturn && (
                        <DetailRow label="Condition (Returned)" value={borrower.conditionOnReturn} />
                    )}
                    <DetailRow label="Reminder Sent" value={borrower.emailSent ? 'Yes' : 'No'} />
                </View>

                {/* Email reminder status */}
                {!isReturned && (
                    <View style={[
                        styles.reminderBanner,
                        { backgroundColor: borrower.emailSent ? '#f0fdf4' : '#fff7ed' },
                    ]}>
                        <Ionicons
                            name={borrower.emailSent ? 'mail' : 'mail-outline'}
                            size={18}
                            color={borrower.emailSent ? '#16a34a' : '#f97316'}
                        />
                        <Text style={[
                            styles.reminderText,
                            { color: borrower.emailSent ? '#15803d' : '#c2410c' },
                        ]}>
                            {borrower.emailSent
                                ? 'Email reminder has been sent to this borrower.'
                                : 'Email reminder will be sent automatically on the due date.'}
                        </Text>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actions}>
                    {!isReturned && (
                        <TouchableOpacity
                            onPress={() => setEditModalVisible(true)}
                            style={styles.editBtn}
                        >
                            <Ionicons name="pencil-outline" size={16} color="white" />
                            <Text style={styles.editBtnText}>Edit / Mark Returned</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={16} color="#ef4444" />
                        <Text style={styles.deleteBtnText}>Delete Record</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <BorrowerFormModal
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                onSaved={load}
                borrower={borrower}
            />
        </>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    hero: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        marginBottom: 12,
    },
    avatarPlaceholder: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: '#fff7ed',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    borrowerName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    borrowerEmail: {
        color: '#6b7280',
        marginTop: 4,
    },
    borrowerPhone: {
        color: '#9ca3af',
        fontSize: 14,
    },
    statusPill: {
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderRadius: 999,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },

    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f3f4f6',
    },
    cardTitle: {
        color: '#1f2937',
        fontWeight: '600',
        marginBottom: 12,
    },

    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f9fafb',
    },
    detailLabel: {
        color: '#6b7280',
        fontSize: 14,
    },
    detailValue: {
        color: '#1f2937',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
        textAlign: 'right',
        marginLeft: 16,
    },

    reminderBanner: {
        marginHorizontal: 16,
        marginTop: 16,
        padding: 12,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    reminderText: {
        fontSize: 14,
        flex: 1,
    },

    actions: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 32,
        gap: 12,
    },
    editBtn: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingVertical: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    editBtnText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    deleteBtn: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 999,
        paddingVertical: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    deleteBtnText: {
        color: '#f87171',
        fontWeight: 'bold',
    },
});