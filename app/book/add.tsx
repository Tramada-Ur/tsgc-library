import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    Image, ScrollView, Alert, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { insertBook } from '../../lib/db/books';
import { pickAndSaveImage } from '../../lib/imageStorage';

export default function AddBookScreen() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [pcsTotal, setPcsTotal] = useState('1');
    const [imageUri, setImageUri] = useState<string | null>(null);

    const handlePickImage = async () => {
        const uri = await pickAndSaveImage();
        if (uri) setImageUri(uri);
    };

    const handleSave = () => {
        if (!title.trim() || !author.trim()) {
            Alert.alert('Required', 'Please enter book name and author.');
            return;
        }
        insertBook({
            title: title.trim(),
            author: author.trim(),
            pcsTotal: parseInt(pcsTotal) || 1,
            pcsBorrowed: 0,
            imageUri,
        });
        router.back();
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>Add Book</Text>

            {/* Image Picker */}
            <TouchableOpacity onPress={handlePickImage} style={styles.imagePicker}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.imagePickerImg} />
                ) : (
                    <Text style={styles.imagePickerText}>Tap to add{'\n'}book cover</Text>
                )}
            </TouchableOpacity>

            <Field label="Book Name *" value={title} onChangeText={setTitle} placeholder="e.g. Things Fall Apart" />
            <Field label="Author *" value={author} onChangeText={setAuthor} placeholder="e.g. Chinua Achebe" />
            <Field label="Pieces in Storage" value={pcsTotal} onChangeText={setPcsTotal} placeholder="1" keyboardType="numeric" />

            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>SAVE BOOK</Text>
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
    imagePicker: {
        width: 128,
        height: 160,
        backgroundColor: '#fff7ed',
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#fdba74',
        borderRadius: 12,
        alignSelf: 'center',
        marginBottom: 24,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    imagePickerImg: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    imagePickerText: {
        color: '#fb923c',
        textAlign: 'center',
        fontSize: 14,
    },
    saveBtn: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingVertical: 16,
        marginTop: 24,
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