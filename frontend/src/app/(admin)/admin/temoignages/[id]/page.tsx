// src/app/(admin)/admin/temoignages/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Star, Calendar, User, Briefcase, Building, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { testimonialsService } from '@/services/testimonial.service';
import type { Testimonial } from '@/types/testimonial.types';

export default function TestimonialDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const id = params.id as string;

    const [testimonial, setTestimonial] = useState<Testimonial | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTestimonial = async () => {
            try {
                const data = await testimonialsService.getTestimonialById(id);
                setTestimonial(data);
            } catch (error) {
                console.error('Error loading testimonial:', error);
                toast({ title: 'Erreur', description: 'Impossible de charger le témoignage', variant: 'destructive' });
                router.push('/admin/temoignages');
            } finally {
                setLoading(false);
            }
        };
        loadTestimonial();
    }, [id, router, toast]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#F13544]" />
            </div>
        );
    }

    if (!testimonial) return null;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/temoignages">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white">
                            Détail du témoignage
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400">
                            De {testimonial.author}
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Link href={`/admin/temoignages/${id}/edit`}>
                        <Button variant="outline">Modifier</Button>
                    </Link>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left Column - Author Info */}
                <div className="lg:col-span-1">
                    <Card>
                        <CardContent className="p-6 text-center">
                            <Avatar className="w-32 h-32 mx-auto mb-4">
                                <AvatarImage src={testimonial.avatar} />
                                <AvatarFallback className="text-3xl bg-gradient-to-br from-[#010B40] to-[#F13544] text-white">
                                    {testimonial.author.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <h2 className="text-xl font-bold">{testimonial.author}</h2>
                            <p className="text-gray-500">{testimonial.role}</p>
                            {testimonial.company && (
                                <p className="text-sm text-gray-400">{testimonial.company}</p>
                            )}

                            <Separator className="my-4" />

                            <div className="space-y-3 text-left">
                                <div className="flex items-center gap-3">
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    <span>Note : {testimonial.rating}/5</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <span>Créé le {formatDate(testimonial.createdAt)}</span>
                                </div>
                                {testimonial.updatedAt !== testimonial.createdAt && (
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        <span>Modifié le {formatDate(testimonial.updatedAt)}</span>
                                    </div>
                                )}
                            </div>

                            <Separator className="my-4" />

                            <div className="flex justify-center gap-2">
                                {testimonial.isPublished ? (
                                    <Badge className="bg-green-100 text-green-700">Publié</Badge>
                                ) : (
                                    <Badge variant="outline" className="text-gray-500">Brouillon</Badge>
                                )}
                                {testimonial.isFeatured && (
                                    <Badge className="bg-amber-100 text-amber-700">Mis en avant</Badge>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Content */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardContent className="p-6">
                            <h2 className="text-xl font-bold mb-4">Témoignage</h2>
                            <div className="bg-gray-50 dark:bg-[#202988]/20 rounded-lg p-6">
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                                    "{testimonial.content}"
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}