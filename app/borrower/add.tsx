import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    Image, ScrollView, Alert, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { insertBorrower } from '../../lib/db/borrowers';
import { updateBook, getBookById, getAllBooks } from '../../lib/db/books';
import { pickAndSaveImage } from '../../lib/imageStorage';

export default function AddBorrowerScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [selectedBookId, setSelectedBookId] = useState('');
    const [issuedDate, setIssuedDate] = useState(new Date());
    const [condition, setCondition] = useState<'Good' | 'Fair' | 'Poor'>('Good');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const books = getAllBooks();
    const dueDate = new Date(issuedDate.getTime() + 28 * 24 * 60 * 60 * 1000);

    const handleSave = () => {
        if (!name.trim() || !email.trim() || !selectedBookId) {
            Alert.alert('Required', 'Please fill in name, email, and select a book.');
            return;
        }
        const book = getBookById(selectedBookId);
        if (!book) return;
        const available = book.pcsTotal - book.pcsBorrowed;
        if (available <= 0) {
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
            conditionOnCollection: condition,
            conditionOnReturn: null,
            returnedAt: null,
            emailSent: false,
        });

        updateBook(selectedBookId, { pcsBorrowed: book.pcsBorrowed + 1 });
        router.back();
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>Add Borrower</Text>

            {/* Avatar */}
            <TouchableOpacity
                onPress={async () => {
                    const uri = await pickAndSaveImage();
                    if (uri) setImageUri(uri);
                }}
                style={styles.avatarPicker}
            >
                {imageUri
                    ? <Image source={{ uri: imageUri }} style={styles.avatarPickerImg} />
                    : <Text style={styles.avatarPickerText}>Add Photo</Text>
                }
            </TouchableOpacity>

            <Field label="Full Name *" value={name} onChangeText={setName} />
            <Field label="Email *" value={email} onChangeText={setEmail} keyboardType="email-address" />
            <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

            {/* Book Selector */}
            <Text style={styles.label}>Book Borrowed *</Text>
            <View style={styles.bookList}>
                {books.map(book => {
                    const isSelected = selectedBookId === book.id;
                    return (
                        <TouchableOpacity
                            key={book.id}
                            onPress={() => setSelectedBookId(book.id)}
                            style={[styles.bookRow, isSelected && styles.bookRowSelected]}
                        >
                            <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                                {isSelected && <View style={styles.radioInner} />}
                            </View>
                            <Text style={styles.bookRowTitle}>{book.title}</Text>
                            <Text style={styles.bookRowAvailable}>
                                {book.pcsTotal - book.pcsBorrowed} available
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Issue Date */}
            <Text style={styles.label}>Date Issued</Text>
            <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={styles.datePickerBtn}
            >
                <Text style={styles.datePickerText}>{issuedDate.toLocaleDateString()}</Text>
            </TouchableOpacity>
            {showDatePicker && (
                <DateTimePicker
                    value={issuedDate}
                    mode="date"
                    onChange={(_, date) => { setShowDatePicker(false); if (date) setIssuedDate(date); }}
                />
            )}
            <Text style={styles.dueDateHint}>Due date: {dueDate.toLocaleDateString()} (28 days)</Text>

            {/* Condition */}
            <Text style={styles.label}>Condition When Collected</Text>
            <View style={styles.conditionRow}>
                {(['Good', 'Fair', 'Poor'] as const).map(c => (
                    <TouchableOpacity
                        key={c}
                        onPress={() => setCondition(c)}
                        style={[styles.conditionBtn, condition === c && styles.conditionBtnActive]}
                    >
                        <Text style={condition === c ? styles.conditionTextActive : styles.conditionText}>{c}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>SAVE BORROWER</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

function Field({ label, ...props }: any) {
    return (
        <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput style={styles.fieldInput} {...props} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    content: {
        padding: 16,
    },
    heading: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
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
        alignSelf: 'center',
        marginBottom: 24,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarPickerImg: {
        width: '100%',
        height: '100%',
    },
    avatarPickerText: {
        color: '#fb923c',
        fontSize: 12,
        textAlign: 'center',
    },
    label: {
        color: '#4b5563',
        fontSize: 14,
        marginBottom: 4,
    },
    bookList: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        marginBottom: 16,
        overflow: 'hidden',
    },
    bookRow: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
        flexDirection: 'row',
        alignItems: 'center',
    },
    bookRowSelected: {
        backgroundColor: '#fff7ed',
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
    bookRowAvailable: {
        color: '#9ca3af',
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
        marginBottom: 24,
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
        color: '#4b5563',
    },
    conditionTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
    saveBtn: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveBtnText: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    fieldWrapper: {
        marginBottom: 16,
    },
    fieldLabel: {
        color: '#4b5563',
        fontSize: 14,
        marginBottom: 4,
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