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
import { Book } from '../../types';
import { insertBook, updateBook } from '../../lib/db/books';
import { pickAndSaveImage, deleteImage } from '../../lib/imageStorage';

interface BookFormModalProps {
    visible: boolean;
    onClose: () => void;
    onSaved: () => void;
    book?: Book;
}

export function BookFormModal({
    visible,
    onClose,
    onSaved,
    book,
}: BookFormModalProps) {
    const isEditing = !!book;

    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [pcsTotal, setPcsTotal] = useState('1');
    const [imageUri, setImageUri] = useState<string | null>(null);

    useEffect(() => {
        if (book) {
            setTitle(book.title);
            setAuthor(book.author);
            setPcsTotal(String(book.pcsTotal));
            setImageUri(book.imageUri);
        } else {
            setTitle('');
            setAuthor('');
            setPcsTotal('1');
            setImageUri(null);
        }
    }, [book, visible]);

    const handlePickImage = async () => {
        const uri = await pickAndSaveImage();
        if (uri) {
            if (imageUri) await deleteImage(imageUri);
            setImageUri(uri);
        }
    };

    const handleRemoveImage = async () => {
        if (imageUri) await deleteImage(imageUri);
        setImageUri(null);
    };

    const handleSave = () => {
        if (!title.trim()) {
            Alert.alert('Required', 'Please enter the book name.');
            return;
        }
        if (!author.trim()) {
            Alert.alert('Required', 'Please enter the author name.');
            return;
        }
        const total = parseInt(pcsTotal) || 1;

        if (isEditing && book) {
            if (total < book.pcsBorrowed) {
                Alert.alert(
                    'Invalid',
                    `You currently have ${book.pcsBorrowed} copies borrowed. Total cannot be less than that.`
                );
                return;
            }
            updateBook(book.id, {
                title: title.trim(),
                author: author.trim(),
                pcsTotal: total,
                imageUri,
            });
        } else {
            insertBook({
                title: title.trim(),
                author: author.trim(),
                pcsTotal: total,
                pcsBorrowed: 0,
                imageUri,
            });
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
                        {isEditing ? 'Edit Book' : 'Add Book'}
                    </Text>
                    <TouchableOpacity onPress={handleSave}>
                        <Text style={styles.headerSave}>Save</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Image Picker */}
                    <View style={styles.imageCentered}>
                        <TouchableOpacity onPress={handlePickImage} style={styles.imagePicker}>
                            {imageUri ? (
                                <Image
                                    source={{ uri: imageUri }}
                                    style={styles.imagePickerImg}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.imagePickerPlaceholder}>
                                    <Ionicons name="book-outline" size={32} color="#fb923c" />
                                    <Text style={styles.imagePickerText}>
                                        Tap to add{'\n'}book cover
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {imageUri && (
                            <TouchableOpacity onPress={handleRemoveImage} style={styles.removeImageBtn}>
                                <Ionicons name="trash-outline" size={14} color="#ef4444" />
                                <Text style={styles.removeImageText}>Remove photo</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <Field
                        label="Book Name *"
                        value={title}
                        onChangeText={setTitle}
                        placeholder="e.g. Things Fall Apart"
                    />
                    <Field
                        label="Author *"
                        value={author}
                        onChangeText={setAuthor}
                        placeholder="e.g. Chinua Achebe"
                    />
                    <Field
                        label="Pieces in Storage"
                        value={pcsTotal}
                        onChangeText={setPcsTotal}
                        placeholder="1"
                        keyboardType="numeric"
                    />

                    {isEditing && book && (
                        <View style={styles.infoBanner}>
                            <Text style={styles.infoBannerText}>
                                📦 Currently borrowed: {book.pcsBorrowed} / {book.pcsTotal} copies.
                                Available: {book.pcsTotal - book.pcsBorrowed}
                            </Text>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={handleSave}
                        style={styles.saveBtn}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.saveBtnText}>
                            {isEditing ? 'SAVE CHANGES' : 'ADD BOOK'}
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
    imageCentered: {
        alignItems: 'center',
        marginBottom: 24,
    },
    imagePicker: {
        width: 128,
        height: 160,
        backgroundColor: '#fff7ed',
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#fdba74',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    imagePickerImg: {
        width: '100%',
        height: '100%',
    },
    imagePickerPlaceholder: {
        alignItems: 'center',
        gap: 8,
    },
    imagePickerText: {
        color: '#fb923c',
        fontSize: 12,
        textAlign: 'center',
    },
    removeImageBtn: {
        marginTop: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    removeImageText: {
        color: '#ef4444',
        fontSize: 12,
    },
    infoBanner: {
        backgroundColor: '#fff7ed',
        borderRadius: 12,
        padding: 12,
        marginTop: 8,
    },
    infoBannerText: {
        color: '#c2410c',
        fontSize: 12,
    },
    saveBtn: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingVertical: 16,
        marginTop: 32,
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