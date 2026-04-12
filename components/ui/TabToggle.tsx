import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

type Tab = 'inventory' | 'borrowers';

export function TabToggle({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
    return (
        <View style={styles.container}>
            {(['inventory', 'borrowers'] as Tab[]).map((tab) => (
                <TouchableOpacity
                    key={tab}
                    onPress={() => onChange(tab)}
                    style={[styles.tab, active === tab && styles.tabActive]}
                >
                    <Text style={[styles.tabText, active === tab && styles.tabTextActive]}>
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#f3f4f6',
        borderRadius: 999,
        marginHorizontal: 16,
        padding: 4,
    },
    tab: {
        flex: 1,
        borderRadius: 999,
        paddingVertical: 8,
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    tabActive: {
        backgroundColor: '#f97316',
    },
    tabText: {
        fontWeight: '600',
        color: '#6b7280',
    },
    tabTextActive: {
        color: '#ffffff',
    },
});