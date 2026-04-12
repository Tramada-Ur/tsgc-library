import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

interface FABProps {
    label: string;
    href: string;
}

export function FAB({ label, href }: FABProps) {
    const router = useRouter();

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                onPress={() => router.push(href)}
                style={styles.button}
                activeOpacity={0.85}
            >
                <Text style={styles.label}>{label}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    button: {
        backgroundColor: '#f97316',
        borderRadius: 999,
        paddingHorizontal: 40,
        paddingVertical: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
    label: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 1.5,
    },
});