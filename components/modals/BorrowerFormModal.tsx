import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    Modal,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Borrower, Book } from '../../types';
import { insertBorrower, updateBorrower } from '../../lib/db/borrowers';
import { getAllBooks, getBookById, updateBook } from '../../lib/db/books';
import { pickAndSaveImage, deleteImage } from '../../lib/imageStorage';

interface BorrowerFormModalProps {
    visible: boolean;
    onClose: () => void;
    onSaved: () => void;
    borrower?: Borrower;
}

type Condition = 'Good' | 'Fair' | 'Poor';

export function BorrowerFormModal({
    visible,
    onClose,
    onSaved,
    borrower,
}: BorrowerFormModalProps) {
    const isEditing = !!borrower;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [selectedBookId, setSelectedBookId] = useState('');
    const [issuedDate, setIssuedDate] = useState(new Date());
    const [conditionOnCollection, setConditionOnCollection] = useState<Condition>('Good');
    const [conditionOnReturn, setConditionOnReturn] = useState<Condition | null>(null);
    const [isReturned, setIsReturned] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);

    const dueDate = new Date(issuedDate.getTime() + 28 * 24 * 60 * 60 * 1000);

    useEffect(() => {
        if (visible) {
            setBooks(getAllBooks());
            if (borrower) {
                setName(borrower.name);
                setEmail(borrower.email);
                setPhone(borrower.phone);
                setImageUri(borrower.imageUri);
                setSelectedBookId(borrower.bookId);
                setIssuedDate(new Date(borrower.issuedDate));
                setConditionOnCollection(borrower.conditionOnCollection);
                setConditionOnReturn(borrower.conditionOnReturn);
                setIsReturned(!!borrower.returnedAt);
            } else {
                resetForm();
            }
        }
    }, [visible, borrower]);

    const resetForm = () => {
        setName('');
        setEmail('');
        setPhone('');
        setImageUri(null);
        setSelectedBookId('');
        setIssuedDate(new Date());
        setConditionOnCollection('Good');
        setConditionOnReturn(null);
        setIsReturned(false);
    };

    const handlePickImage = async () => {
        const uri = await pickAndSaveImage();
        if (uri) {
            if (imageUri) await deleteImage(imageUri);
            setImageUri(uri);
        }
    };

    const handleSave = () => {
        if (!name.trim()) {
            Alert.alert('Required', "Please enter the borrower's name.");
            return;
        }
        if (!email.trim()) {
            Alert.alert('Required', "Please enter the borrower's email.");
            return;
        }
        if (!selectedBookId) {
            Alert.alert('Required', 'Please select a book.');
            return;
        }

        if (isEditing && borrower) {
            const justReturned = isReturned && !borrower.returnedAt;
            updateBorrower(borrower.id, {
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                imageUri,
                conditionOnReturn,
                returnedAt: isReturned ? (borrower.returnedAt ?? new Date().toISOString()) : null,
            });

            if (justReturned) {
                const book = getBookById(borrower.bookId);
                if (book && book.pcsBorrowed > 0) {
                    updateBook(book.id, { pcsBorrowed: book.pcsBorrowed - 1 });
                }
            }
        } else {
            const book = getBookById(selectedBookId);
            if (!book) return;

            if (book.pcsTotal - book.pcsBorrowed <= 0) {
                Alert.alert('No Copies Available', 'All copies of this book are currently borrowed.');
                return;
            }

            insertBorrower({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                imageUri,
                bookId: selectedBookId,
                bookTitle: book.title,
                issuedDate: issuedDate.toISOString(),
                dueDate: dueDate.toISOString(),
                conditionOnCollection,
                conditionOnReturn: null,
                returnedAt: null,
                emailSent: false,
            });

            updateBook(book.id, { pcsBorrowed: book.pcsBorrowed + 1 });
        }

        onSaved();
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color="#6b7280" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {isEditing ? 'Edit Borrower' : 'Add Borrower'}
                    </Text>
                    <TouchableOpacity onPress={handleSave}>
                        <Text style={styles.headerSave}>Save</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Avatar Picker */}
                    <View style={styles.avatarCentered}>
                        <TouchableOpacity onPress={handlePickImage} style={styles.avatarPicker}>
                            {imageUri ? (
                                <Image
                                    source={{ uri: imageUri }}
                                    style={styles.avatarPickerImg}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.avatarPickerPlaceholder}>
                                    <Ionicons name="person-outline" size={28} color="#fb923c" />
                                    <Text style={styles.avatarPickerText}>Add Photo</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    <Field label="Full Name *" value={name} onChangeText={setName} placeholder="e.g. John Doe" />
                    <Field label="Email *" value={email} onChangeText={setEmail} placeholder="e.g. john@email.com" keyboardType="email-address" autoCapitalize="none" />
                    <Field label="Phone Number" value={phone} onChangeText={setPhone} placeholder="e.g. 08012345678" keyboardType="phone-pad" />

                    {/* Book Selector — only when adding */}
                    {!isEditing && (
                        <>
                            <Text style={styles.label}>Book Borrowed *</Text>
                            <View style={styles.bookList}>
                                {books.length === 0 && (
                                    <View style={styles.noBooksMsg}>
                                        <Text style={styles.noBooksText}>
                                            No books in inventory yet. Add books first.
                                        </Text>
                                    </View>
                                )}
                                {books.map((book, index) => {
                                    const available = book.pcsTotal - book.pcsBorrowed;
                                    const isSelected = selectedBookId === book.id;
                                    return (
                                        <TouchableOpacity
                                            key={book.id}
                                            onPress={() => available > 0 && setSelectedBookId(book.id)}
                                            style={[
                                                styles.bookRow,
                                                index < books.length - 1 && styles.bookRowBorder,
                                                isSelected && styles.bookRowSelected,
                                                available === 0 && styles.bookRowDisabled,
                                            ]}
                                        >
                                            <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                                                {isSelected && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.bookRowTitle}>{book.title}</Text>
                                            <Text style={available > 0 ? styles.bookAvailable : styles.bookUnavailable}>
                                                {available > 0 ? `${available} available` : 'None left'}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </>
                    )}

                    {/* Issue Date — only when adding */}
                    {!isEditing && (
                        <>
                            <Text style={styles.label}>Date Issued</Text>
                            <TouchableOpacity
                                onPress={() => setShowDatePicker(true)}
                                style={styles.datePickerBtn}
                            >
                                <Text style={styles.datePickerText}>
                                    {issuedDate.toLocaleDateString()}
                                </Text>
                                <Ionicons name="calendar-outline" size={18} color="#9ca3af" />
                            </TouchableOpacity>
                            <Text style={styles.dueDateHint}>
                                Due date: {dueDate.toLocaleDateString()} (28 days later)
                            </Text>
                            {showDatePicker && (
                                <DateTimePicker
                                    value={issuedDate}
                                    mode="date"
                                    display="default"
                                    onChange={(_, date) => {
                                        setShowDatePicker(false);
                                        if (date) setIssuedDate(date);
                                    }}
                                />
                            )}
                        </>
                    )}

                    {/* Condition on Collection — only when adding */}
                    {!isEditing && (
                        <>
                            <Text style={styles.label}>Condition When Collected</Text>
                            <ConditionPicker value={conditionOnCollection} onChange={setConditionOnCollection} />
                        </>
                    )}

                    {/* Return section — only when editing */}
                    {isEditing && (
                        <View style={styles.returnSection}>
                            <View style={styles.returnToggleCard}>
                                <View style={styles.returnToggleRow}>
                                    <Text style={styles.returnToggleLabel}>Mark as Returned</Text>
                                    <TouchableOpacity
                                        onPress={() => setIsReturned(!isReturned)}
                                        style={[styles.toggle, isReturned && styles.toggleActive]}
                                    >
                                        <View style={[styles.toggleThumb, isReturned && styles.toggleThumbActive]} />
                                    </TouchableOpacity>
                                </View>

                                {isReturned && (
                                    <View style={styles.returnConditionSection}>
                                        <Text style={styles.label}>Condition When Returned</Text>
                                        <ConditionPicker
                                            value={conditionOnReturn ?? 'Good'}
                                            onChange={setConditionOnReturn}
                                        />
                                    </View>
                                )}
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={handleSave}
                        style={styles.saveBtn}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.saveBtnText}>
                            {isEditing ? 'SAVE CHANGES' : 'ADD BORROWER'}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

function Field({
    label,
    ...props
}: { label: string } & React.ComponentProps<typeof TextInput>) {
    return (
        <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput
                style={styles.fieldInput}
                placeholderTextColor="#9ca3af"
                {...props}
            />
        </View>
    );
}

function ConditionPicker({
    value,
    onChange,
}: {
    value: Condition;
    onChange: (c: Condition) => void;
}) {
    return (
        <View style={styles.conditionRow}>
            {(['Good', 'Fair', 'Poor'] as Condition[]).map((c) => (
                <TouchableOpacity
                    key={c}
                    onPress={() => onChange(c)}
                    style={[styles.conditionBtn, value === c && styles.conditionBtnActive]}
                >
                    <Text style={value === c ? styles.conditionTextActive : styles.conditionText}>
                        {c}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
        backgroundColor: '#ffffff',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    headerSave: {
        color: '#f97316',
        fontWeight: 'bold',
        fontSize: 16,
    },
    scrollContent: {
        padding: 16,
    },
    avatarCentered: {
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarPicker: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff7ed',
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#fdba74',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarPickerImg: {
        width: '100%',
        height: '100%',
    },
    avatarPickerPlaceholder: {
        alignItems: 'center',
    },
    avatarPickerText: {
        color: '#fb923c',
        fontSize: 10,
        marginTop: 4,
    },
    label: {
        color: '#4b5563',
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '500',
    },
    bookList: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        marginBottom: 16,
        overflow: 'hidden',
    },
    noBooksMsg: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    noBooksText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    bookRow: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
    },
    bookRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    bookRowSelected: {
        backgroundColor: '#fff7ed',
    },
    bookRowDisabled: {
        opacity: 0.4,
    },
    radioOuter: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#d1d5db',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioOuterSelected: {
        borderColor: '#f97316',
    },
    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#f97316',
    },
    bookRowTitle: {
        color: '#1f2937',
        flex: 1,
    },
    bookAvailable: {
        color: '#22c55e',
        fontSize: 12,
    },
    bookUnavailable: {
        color: '#f87171',
        fontSize: 12,
    },
    datePickerBtn: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    datePickerText: {
        color: '#1f2937',
    },
    dueDateHint: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 16,
    },
    conditionRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    conditionBtn: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        backgroundColor: '#ffffff',
        alignItems: 'center',
    },
    conditionBtnActive: {
        backgroundColor: '#f97316',
        borderColor: '#f97316',
    },
    conditionText: {
        color: '#6b7280',
    },
    conditionTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
    returnSection: {
        marginTop: 8,
    },
    returnToggleCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    returnToggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    returnToggleLabel: {
        color: '#374151',
        fontWeight: '500',
    },
    toggle: {
        width: 48,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#e5e7eb',
        alignItems: 'center',
        justifyContent: 'center',
    },
    toggleActive: {
        backgroundColor: '#f97316',
    },
    toggleThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#ffffff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
        position: 'absolute',
        left: 2,
    },
    toggleThumbActive: {
        left: 26,
    },
    returnConditionSection: {
        marginTop: 16,
    },
    saveBtn: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingVertical: 16,
        marginTop: 16,
        alignItems: 'center',
    },
    saveBtnText: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 1.5,
    },
    fieldWrapper: {
        marginBottom: 16,
    },
    fieldLabel: {
        color: '#4b5563',
        fontSize: 14,
        marginBottom: 4,
        fontWeight: '500',
    },
    fieldInput: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        color: '#1f2937',
        fontSize: 14,
    },
});