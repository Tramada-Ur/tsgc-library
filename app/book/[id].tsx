import React, { useEffect, useState, useCallback } from 'react';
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
import { Book, Borrower } from '../../types';
import { getBookById, deleteBook } from '../../lib/db/books';
import { getAllBorrowers } from '../../lib/db/borrowers';
import { deleteImage } from '../../lib/imageStorage';
import { BookFormModal } from '../../components/modals/BookFormModal';

export default function BookDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    const [book, setBook] = useState<Book | null>(null);
    const [activeBorrowers, setActiveBorrowers] = useState<Borrower[]>([]);
    const [editModalVisible, setEditModalVisible] = useState(false);

    const load = useCallback(() => {
        if (!id) return;
        const found = getBookById(id);
        if (!found) {
            router.back();
            return;
        }
        setBook(found);

        const all = getAllBorrowers();
        const active = all.filter((b) => b.bookId === id && !b.returnedAt);
        setActiveBorrowers(active);
    }, [id]);

    useFocusEffect(load);
    useEffect(() => { load(); }, []);

    const handleDelete = () => {
        if (!book) return;

        if (book.pcsBorrowed > 0) {
            Alert.alert(
                'Cannot Delete',
                `This book still has ${book.pcsBorrowed} copy(s) borrowed. Please ensure all copies are returned before deleting.`
            );
            return;
        }

        Alert.alert(
            'Delete Book',
            `Are you sure you want to delete "${book.title}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (book.imageUri) await deleteImage(book.imageUri);
                        deleteBook(book.id);
                        router.back();
                    },
                },
            ]
        );
    };

    if (!book) return null;

    const available = book.pcsTotal - book.pcsBorrowed;

    return (
        <>
            <ScrollView style={styles.container}>
                {/* Book Cover + Title Hero */}
                <View style={styles.hero}>
                    {book.imageUri ? (
                        <Image
                            source={{ uri: book.imageUri }}
                            style={styles.coverImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.coverPlaceholder}>
                            <Ionicons name="book-outline" size={48} color="#fb923c" />
                        </View>
                    )}
                    <Text style={styles.bookTitle}>{book.title}</Text>
                    <Text style={styles.bookAuthor}>{book.author}</Text>

                    <View style={[styles.availabilityPill, available > 0 ? styles.availablePill : styles.unavailablePill]}>
                        <Text style={[styles.availabilityText, available > 0 ? styles.availableText : styles.unavailableText]}>
                            {available > 0 ? `${available} Available` : 'None Available'}
                        </Text>
                    </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <StatCard label="Total Copies" value={book.pcsTotal} color="orange" />
                    <StatCard label="Borrowed" value={book.pcsBorrowed} color="red" />
                    <StatCard label="Available" value={available} color="green" />
                </View>

                {/* Details Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Book Details</Text>
                    <DetailRow label="Book Name" value={book.title} />
                    <DetailRow label="Author" value={book.author} />
                    <DetailRow
                        label="Date Added"
                        value={new Date(book.addedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })}
                    />
                </View>

                {/* Active Borrowers */}
                {activeBorrowers.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>
                            Currently Borrowed By ({activeBorrowers.length})
                        </Text>
                        {activeBorrowers.map((b, i) => (
                            <TouchableOpacity
                                key={b.id}
                                onPress={() => router.push(`/borrower/${b.id}`)}
                                style={[
                                    styles.borrowerRow,
                                    i < activeBorrowers.length - 1 && styles.borrowerRowBorder,
                                ]}
                            >
                                <View>
                                    <Text style={styles.borrowerName}>{b.name}</Text>
                                    <Text style={styles.borrowerDue}>
                                        Due: {new Date(b.dueDate).toLocaleDateString()}
                                    </Text>
                                </View>
                                <View style={styles.borrowerRight}>
                                    {new Date() > new Date(b.dueDate) && (
                                        <View style={styles.overdueBadge}>
                                            <Text style={styles.overdueText}>OVERDUE</Text>
                                        </View>
                                    )}
                                    <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        onPress={() => setEditModalVisible(true)}
                        style={[styles.actionBtn, styles.editBtn]}
                    >
                        <Ionicons name="pencil-outline" size={16} color="white" />
                        <Text style={styles.editBtnText}>Edit Book</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleDelete}
                        style={[styles.actionBtn, styles.deleteBtn]}
                    >
                        <Ionicons name="trash-outline" size={16} color="#ef4444" />
                        <Text style={styles.deleteBtnText}>Delete</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <BookFormModal
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                onSaved={load}
                book={book}
            />
        </>
    );
}

function StatCard({
    label,
    value,
    color,
}: {
    label: string;
    value: number;
    color: 'orange' | 'red' | 'green';
}) {
    const bgMap = { orange: '#fff7ed', red: '#fef2f2', green: '#f0fdf4' };
    const textMap = { orange: '#ea580c', red: '#ef4444', green: '#16a34a' };

    return (
        <View style={[styles.statCard, { backgroundColor: bgMap[color] }]}>
            <Text style={[styles.statValue, { color: textMap[color] }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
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
    coverImage: {
        width: 128,
        height: 176,
        borderRadius: 12,
        marginBottom: 16,
    },
    coverPlaceholder: {
        width: 128,
        height: 176,
        borderRadius: 12,
        backgroundColor: '#fff7ed',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    bookTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        textAlign: 'center',
    },
    bookAuthor: {
        color: '#6b7280',
        marginTop: 4,
    },
    availabilityPill: {
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderRadius: 999,
    },
    availablePill: { backgroundColor: '#dcfce7' },
    unavailablePill: { backgroundColor: '#fee2e2' },
    availabilityText: { fontSize: 14, fontWeight: '600' },
    availableText: { color: '#16a34a' },
    unavailableText: { color: '#ef4444' },

    statsRow: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginTop: 16,
        gap: 12,
    },
    statCard: {
        flex: 1,
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    statLabel: {
        color: '#6b7280',
        fontSize: 11,
        marginTop: 4,
        textAlign: 'center',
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
    },

    borrowerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    borrowerRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    borrowerName: {
        color: '#1f2937',
        fontWeight: '500',
    },
    borrowerDue: {
        color: '#9ca3af',
        fontSize: 12,
    },
    borrowerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    overdueBadge: {
        backgroundColor: '#fee2e2',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        marginRight: 4,
    },
    overdueText: {
        color: '#ef4444',
        fontSize: 10,
        fontWeight: '600',
    },

    actionRow: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 32,
        gap: 12,
    },
    actionBtn: {
        flex: 1,
        borderRadius: 999,
        paddingVertical: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    editBtn: {
        backgroundColor: '#f97316',
    },
    editBtnText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    deleteBtn: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#fca5a5',
    },
    deleteBtnText: {
        color: '#f87171',
        fontWeight: 'bold',
    },
});