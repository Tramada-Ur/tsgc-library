import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface EmptyStateProps {
    message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>📭</Text>
            <Text style={styles.message}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
        gap: 12,
    },
    emoji: {
        fontSize: 48,
    },
    message: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '500',
    },
});