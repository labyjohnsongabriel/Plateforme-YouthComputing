import { useState, useCallback } from 'react';

export interface ToastProps {
    title?: string;
    description?: string;
    variant?: 'default' | 'destructive' | 'success';
    duration?: number;
}

export interface Toast extends ToastProps {
    id: string;
}

export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const toast = useCallback((props: ToastProps) => {
        const id = Math.random().toString(36).substring(2, 9);

        const newToast: Toast = {
            id,
            title: props.title,
            description: props.description,
            variant: props.variant || 'default',
            duration: props.duration || 3000,
        };

        setToasts((prev) => [...prev, newToast]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, newToast.duration);

        return id;
    }, []);

    const dismiss = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return {
        toast,
        dismiss,
        toasts,
    };
}