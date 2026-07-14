// src/app/(admin)/admin/temoignages/nouveau/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Star, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { testimonialsService } from '@/services/testimonial.service';

export default function NewTestimonialPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [formData, setFormData] = useState({
        author: '',
        role: '',
        company: '',
        avatar: '',
        content: '',
        isPublished: true,
        isFeatured: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.author || !formData.role || !formData.content) {
            toast({ title: 'Erreur', description: 'Veuillez remplir tous les champs obligatoires', variant: 'destructive' });
            return;
        }

        setLoading(true);
        try {
            await testimonialsService.createTestimonial({
                ...formData,
                rating,
                order: 0,
            });
            toast({ title: 'Succès', description: 'Témoignage ajouté avec succès' });
            router.push('/admin/temoignages');
        } catch (error: any) {
            console.error('Error creating testimonial:', error);
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Une erreur est survenue', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/temoignages">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white">
                        Nouveau témoignage
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Ajoutez un avis d'apprenant
                    </p>
                </div>
            </div>

            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <Label htmlFor="author">Nom de l'auteur *</Label>
                                <Input
                                    id="author"
                                    value={formData.author}
                                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                    placeholder="Jean Dupont"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="role">Fonction / Poste *</Label>
                                <Input
                                    id="role"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    placeholder="Développeur Full Stack"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <Label htmlFor="company">Entreprise / Organisation</Label>
                                <Input
                                    id="company"
                                    value={formData.company}
                                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    placeholder="Tech Company"
                                />
                            </div>
                            <div>
                                <Label htmlFor="avatar">URL de l'avatar</Label>
                                <Input
                                    id="avatar"
                                    value={formData.avatar}
                                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                                    placeholder="https://..."
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Note /5 *</Label>
                            <div className="flex items-center gap-1 mt-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        className="focus:outline-none"
                                    >
                                        <Star
                                            className={`w-8 h-8 transition-all ${star <= (hoverRating || rating)
                                                    ? 'text-yellow-400 fill-yellow-400 scale-110'
                                                    : 'text-gray-300 dark:text-gray-600'
                                                }`}
                                        />
                                    </button>
                                ))}
                                <span className="ml-3 text-sm text-gray-500">
                                    {rating} / 5 étoiles
                                </span>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="content">Témoignage *</Label>
                            <Textarea
                                id="content"
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Partagez votre expérience..."
                                rows={5}
                                required
                            />
                        </div>

                        <div className="flex gap-6">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.isPublished}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isPublished: checked })}
                                />
                                <Label>Publier immédiatement</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.isFeatured}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                                />
                                <Label>Mettre en avant</Label>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button type="button" variant="outline" onClick={() => router.back()}>
                                Annuler
                            </Button>
                            <Button type="submit" className="bg-[#F13544] text-white hover:bg-[#F13544]/80" disabled={loading}>
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Ajouter le témoignage
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}