import { supabase } from './supabase';

// Create a notification in the database
export async function createNotification(
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
) {
    try {
        const { error } = await supabase
            .from('notifications')
            .insert({
                title,
                message,
                notification_type: type,
                is_read: false,
            });

        if (error) {
            console.error('Error creating notification:', error);
        }
    } catch (err) {
        console.error('Failed to create notification:', err);
    }
}

// Notification templates for common actions
export const notify = {
    medicineAdded: (name: string) =>
        createNotification(
            'New Medicine Added',
            `${name} has been added to the inventory.`,
            'success'
        ),
    medicineUpdated: (name: string) =>
        createNotification(
            'Medicine Updated',
            `${name} has been updated.`,
            'info'
        ),
    medicineDeleted: (name: string) =>
        createNotification(
            'Medicine Removed',
            `${name} has been removed from the inventory.`,
            'warning'
        ),
    categoryAdded: (name: string) =>
        createNotification(
            'New Category Created',
            `Category "${name}" has been added.`,
            'success'
        ),
    categoryUpdated: (name: string) =>
        createNotification(
            'Category Updated',
            `Category "${name}" has been updated.`,
            'info'
        ),
    categoryDeleted: (name: string) =>
        createNotification(
            'Category Deleted',
            `Category "${name}" has been removed.`,
            'warning'
        ),
    barangayAdded: (name: string) =>
        createNotification(
            'New Barangay Added',
            `Barangay "${name}" has been registered.`,
            'success'
        ),
    userAdded: (name: string) =>
        createNotification(
            'New User Added',
            `User "${name}" has been added to the system.`,
            'success'
        ),
    lowStockAlert: (name: string, stock: number) =>
        createNotification(
            'Low Stock Alert',
            `${name} is running low (${stock} remaining).`,
            'warning'
        ),
    alertResolved: (message: string) =>
        createNotification(
            'Alert Resolved',
            message,
            'success'
        ),
};
