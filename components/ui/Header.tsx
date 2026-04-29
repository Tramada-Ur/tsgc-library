import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HeaderProps {
    overdueCount?: number;
    onBellPress?: () => void;
}

export function Header({ overdueCount = 0, onBellPress }: HeaderProps) {
    return (
        <View style={styles.container}>
            {/* Logo + Title */}
            <View style={styles.logoRow}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.title}>TSGC LIBRARY</Text>
            </View>

            {/* Bell with overdue badge */}
            <TouchableOpacity
                onPress={onBellPress}
                style={styles.bellBtn}
                activeOpacity={0.7}
            >
                <Ionicons name="notifications" size={26} color="#f97316" />
                {overdueCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                            {overdueCount > 99 ? '99+' : overdueCount}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logo: {
        width: 40,
        height: 40,
        borderRadius: 20,
        resizeMode: "cover",
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        letterSpacing: 1,
    },
    bellBtn: {
        padding: 4,
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#ef4444',
        borderRadius: 999,
        minWidth: 16,
        height: 16,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: 'bold',
    },
});