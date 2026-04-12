import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Borrower } from '../types';

// Configure how notifications appear when the app is in the foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.warn('Notification permissions not granted.');
        return false;
    }

    // Required for Android
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('library-reminders', {
            name: 'Library Reminders',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#f97316',
        });
    }

    return true;
}

// Schedule a local notification for a specific borrower's due date
export async function scheduleDueNotification(
    borrower: Borrower
): Promise<string | null> {
    const due = new Date(borrower.dueDate);
    const now = new Date();

    // Don't schedule if already past
    if (due <= now) return null;

    // Cancel any existing notification for this borrower first
    await cancelDueNotification(borrower.id);

    const notificationId = await Notifications.scheduleNotificationAsync({
        identifier: `due_${borrower.id}`,
        content: {
            title: '📚 Book Due Today',
            body: `${borrower.name} borrowed "${borrower.bookTitle}" and it's due today.`,
            data: { borrowerId: borrower.id },
            sound: true,
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: due,
            channelId: 'library-reminders',
        },
    });

    return notificationId;
}

// Schedule an overdue notification (fires immediately if already overdue,
// or at due date + 1 day if not yet due)
export async function scheduleOverdueNotification(
    borrower: Borrower
): Promise<string | null> {
    const due = new Date(borrower.dueDate);
    const oneDayAfterDue = new Date(due.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();

    // If already overdue, fire in 5 seconds (immediate alert on app open)
    const triggerDate = oneDayAfterDue <= now ? new Date(now.getTime() + 5000) : oneDayAfterDue;

    await cancelOverdueNotification(borrower.id);

    const notificationId = await Notifications.scheduleNotificationAsync({
        identifier: `overdue_${borrower.id}`,
        content: {
            title: '⚠️ Overdue Book',
            body: `"${borrower.bookTitle}" borrowed by ${borrower.name} is overdue. An email reminder has been sent.`,
            data: { borrowerId: borrower.id },
            sound: true,
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: 'library-reminders',
        },
    });

    return notificationId;
}

export async function cancelDueNotification(borrowerId: string) {
    await Notifications.cancelScheduledNotificationAsync(`due_${borrowerId}`);
}

export async function cancelOverdueNotification(borrowerId: string) {
    await Notifications.cancelScheduledNotificationAsync(`overdue_${borrowerId}`);
}

// Cancel all notifications for a borrower (call when book is returned)
export async function cancelAllBorrowerNotifications(borrowerId: string) {
    await cancelDueNotification(borrowerId);
    await cancelOverdueNotification(borrowerId);
}

// Call this on app launch — reschedules notifications for all active borrowers
// in case the app was reinstalled or notifications were cleared
export async function syncNotificationsWithDB(borrowers: Borrower[]) {
    const granted = await requestNotificationPermissions();
    if (!granted) return;

    for (const borrower of borrowers) {
        // Skip returned books
        if (borrower.returnedAt) {
            await cancelAllBorrowerNotifications(borrower.id);
            continue;
        }

        const due = new Date(borrower.dueDate);
        const now = new Date();

        if (now > due) {
            // Already overdue — schedule overdue alert
            await scheduleOverdueNotification(borrower);
        } else {
            // Still active — schedule due date reminder
            await scheduleDueNotification(borrower);
        }
    }
}