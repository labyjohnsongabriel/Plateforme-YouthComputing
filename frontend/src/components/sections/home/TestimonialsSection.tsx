// src/components/sections/home/TestimonialsSection.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { testimonialsService } from '@/services/testimonial.service';
import type { Testimonial } from '@/types/testimonial.types';

export default function TestimonialsSection() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTestimonials = async () => {
            try {
                const response = await testimonialsService.getFeaturedTestimonials(10);
                setTestimonials(response);
            } catch (error) {
                console.error('Error loading testimonials:', error);
            } finally {
                setLoading(false);
            }
        };
        loadTestimonials();
    }, []);

    const next = () => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    };

    const prev = () => {
        setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    if (loading || testimonials.length === 0) return null;

    const current = testimonials[currentIndex];

    return (
        <section className="py-20 bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90">
            <div className="container mx-auto max-w-6xl px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-[#010B40] dark:text-white mb-4">
                        Ce qu'ils disent de nous
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Découvrez les témoignages de nos apprenants et partenaires
                    </p>
                </motion.div>

                <div className="relative">
                    <Card className="max-w-3xl mx-auto shadow-xl">
                        <CardContent className="p-8 md:p-12">
                            <Quote className="w-12 h-12 text-[#F13544] opacity-30 mb-6" />

                            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-8 italic">
                                "{current.content}"
                            </p>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Avatar className="w-12 h-12">
                                        <AvatarImage src={current.avatar} />
                                        <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white">
                                            {current.author.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h4 className="font-semibold text-[#010B40] dark:text-white">
                                            {current.author}
                                        </h4>
                                        <p className="text-sm text-gray-500">
                                            {current.role}
                                            {current.company && ` · ${current.company}`}
                                        </p>
                                        <div className="flex items-center gap-0.5 mt-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-3 h-3 ${i < current.rating
                                                            ? 'text-yellow-400 fill-yellow-400'
                                                            : 'text-gray-300'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {testimonials.length > 1 && (
                        <>
                            <button
                                onClick={prev}
                                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 lg:-translate-x-12 p-2 rounded-full bg-white dark:bg-[#010B40] shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-white/10"
                            >
                                <ChevronLeft className="w-5 h-5 text-[#010B40] dark:text-white" />
                            </button>
                            <button
                                onClick={next}
                                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 lg:translate-x-12 p-2 rounded-full bg-white dark:bg-[#010B40] shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-white/10"
                            >
                                <ChevronRight className="w-5 h-5 text-[#010B40] dark:text-white" />
                            </button>
                        </>
                    )}
                </div>

                {/* Dots indicator */}
                {testimonials.length > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                        {testimonials.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                className={`w-2 h-2 rounded-full transition-all ${index === currentIndex
                                        ? 'w-6 bg-[#F13544]'
                                        : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}