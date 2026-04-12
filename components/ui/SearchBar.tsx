import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
    value: string;
    onChangeText: (text: string) => void;
}

export function SearchBar({ value, onChangeText }: Props) {
    return (
        <View style={styles.wrapper}>
            <View style={styles.inputRow}>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder=""
                    placeholderTextColor="#9ca3af"
                    style={styles.input}
                    returnKeyType="search"
                />
                <TouchableOpacity>
                    <Ionicons name="search" size={22} color="#1a1a1a" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginHorizontal: 16,
        marginVertical: 12,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        paddingHorizontal: 12,
        height: 48,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1a1a1a',
    },
});