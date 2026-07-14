// src/components/common/ImageWithFallback.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

interface ImageWithFallbackProps {
    src: string;
    alt: string;
    className?: string;
    width?: number;
    height?: number;
    fill?: boolean;
    objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}

export default function ImageWithFallback({
    src,
    alt,
    className = '',
    width,
    height,
    fill = false,
    objectFit = 'cover'
}: ImageWithFallbackProps) {
    const [imgSrc, setImgSrc] = useState(src);
    const [hasError, setHasError] = useState(false);

    // Image placeholder par défaut (base64 SVG)
    const defaultImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f0f0f0'/%3E%3Ccircle cx='200' cy='120' r='40' fill='%23c0c0c0'/%3E%3Crect x='120' y='180' width='160' height='20' rx='10' fill='%23c0c0c0'/%3E%3Crect x='140' y='210' width='120' height='15' rx='7.5' fill='%23d0d0d0'/%3E%3Crect x='160' y='235' width='80' height='10' rx='5' fill='%23e0e0e0'/%3E%3Ctext x='200' y='280' text-anchor='middle' font-family='Arial' font-size='14' fill='%23999'%3EImage non disponible%3C/text%3E%3C/svg%3E";

    if (hasError) {
        if (fill) {
            return (
                <div className={`relative bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 ${className}`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <ImageIcon className="w-12 h-12 text-gray-400" />
                    </div>
                </div>
            );
        }
        return (
            <div
                className={`bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center ${className}`}
                style={{ width, height }}
            >
                <ImageIcon className="w-12 h-12 text-gray-400" />
            </div>
        );
    }

    if (fill) {
        return (
            <Image
                src={imgSrc}
                alt={alt}
                fill
                className={`object-${objectFit} ${className}`}
                onError={() => {
                    setHasError(true);
                    setImgSrc(defaultImage);
                }}
            />
        );
    }

    return (
        <Image
            src={imgSrc}
            alt={alt}
            width={width}
            height={height}
            className={`object-${objectFit} ${className}`}
            onError={() => {
                setHasError(true);
                setImgSrc(defaultImage);
            }}
        />
    );
}