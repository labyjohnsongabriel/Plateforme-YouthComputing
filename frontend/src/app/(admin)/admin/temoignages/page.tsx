// src/app/(admin)/admin/temoignages/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    Eye,
    Star,
    StarOff,
    EyeOff,
    EyeIcon,
    MoreVertical,
    Loader2,
    X,
    Filter,
    RefreshCw,
    CheckCircle,
    XCircle,
    MessageSquare,
    User
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { testimonialsService } from '@/services/testimonial.service';
import type { Testimonial } from '@/types/testimonial.types';

// Composant pour les étoiles de notation
function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={`w-4 h-4 ${
                        star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300 dark:text-gray-600'
                    }`}
                />
            ))}
        </div>
    );
}

export default function AdminTestimonialsPage() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [selectedFeatured, setSelectedFeatured] = useState<string>('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const { toast } = useToast();

    const loadTestimonials = useCallback(async () => {
        setLoading(true);
        try {
            const filters: any = { page: pagination.page, limit: pagination.limit };
            if (searchTerm) filters.search = searchTerm;
            if (selectedStatus !== 'all') filters.isPublished = selectedStatus === 'published';
            if (selectedFeatured !== 'all') filters.isFeatured = selectedFeatured === 'featured';

            const response = await testimonialsService.getTestimonials(filters);
            setTestimonials(response.data);
            setPagination(response.pagination);
        } catch (error) {
            console.error('Error loading testimonials:', error);
            toast({ title: 'Erreur', description: 'Impossible de charger les témoignages', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, searchTerm, selectedStatus, selectedFeatured, toast]);

    useEffect(() => {
        loadTestimonials();
    }, [loadTestimonials]);

    const handleTogglePublish = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await testimonialsService.togglePublish(id, !currentStatus);
            toast({ title: 'Succès', description: `Témoignage ${!currentStatus ? 'publié' : 'dépublié'}` });
            loadTestimonials();
        } catch (error) {
            console.error('Error toggling publish:', error);
            toast({ title: 'Erreur', description: 'Impossible de modifier le statut', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleFeature = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await testimonialsService.toggleFeature(id, !currentStatus);
            toast({ title: 'Succès', description: `Témoignage ${!currentStatus ? 'mis en avant' : 'retiré des favoris'}` });
            loadTestimonials();
        } catch (error) {
            console.error('Error toggling feature:', error);
            toast({ title: 'Erreur', description: 'Impossible de modifier le statut', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedTestimonial) return;
        setActionLoading(true);
        try {
            await testimonialsService.deleteTestimonial(selectedTestimonial._id);
            toast({ title: 'Succès', description: 'Témoignage supprimé' });
            loadTestimonials();
            setDeleteDialogOpen(false);
            setSelectedTestimonial(null);
        } catch (error) {
            console.error('Error deleting testimonial:', error);
            toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setSelectedFeatured('all');
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const stats = {
        total: pagination.total,
        published: testimonials.filter(t => t.isPublished).length,
        featured: testimonials.filter(t => t.isFeatured && t.isPublished).length,
        avgRating: testimonials.length > 0 
            ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1)
            : '0',
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white">
                        Gestion des témoignages
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Gérez les avis et témoignages des apprenants
                    </p>
                </div>
                <Link href="/admin/temoignages/nouveau">
                    <Button className="bg-[#F13544] text-white hover:bg-[#F13544]/80">
                        <Plus className="w-4 h-4 mr-2" />
                        Nouveau témoignage
                    </Button>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total témoignages</p>
                            <p className="text-2xl font-bold">{stats.total}</p>
                        </div>
                        <MessageSquare className="w-8 h-8 text-[#F13544] opacity-50" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Publiés</p>
                            <p className="text-2xl font-bold text-green-600">{stats.published}</p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Mis en avant</p>
                            <p className="text-2xl font-bold text-amber-600">{stats.featured}</p>
                        </div>
                        <Star className="w-8 h-8 text-amber-500 opacity-50" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Note moyenne</p>
                            <p className="text-2xl font-bold text-blue-600">{stats.avgRating}/5</p>
                        </div>
                        <Star className="w-8 h-8 text-blue-500 opacity-50 fill-blue-500" />
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Rechercher par auteur, contenu..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Statut" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous</SelectItem>
                                <SelectItem value="published">Publiés</SelectItem>
                                <SelectItem value="draft">Brouillons</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={selectedFeatured} onValueChange={setSelectedFeatured}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Mise en avant" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous</SelectItem>
                                <SelectItem value="featured">Mis en avant</SelectItem>
                                <SelectItem value="not_featured">Non mis en avant</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" onClick={loadTestimonials}>
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Actualiser
                        </Button>
                        {(searchTerm || selectedStatus !== 'all' || selectedFeatured !== 'all') && (
                            <Button variant="ghost" onClick={resetFilters}>
                                <X className="w-4 h-4 mr-2" />
                                Réinitialiser
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[25%]">Auteur</TableHead>
                                <TableHead>Témoignage</TableHead>
                                <TableHead>Note</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Mis en avant</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        <Loader2 className="w-8 h-8 animate-spin text-[#F13544] mx-auto" />
                                    </TableCell>
                                </TableRow>
                            ) : testimonials.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                        Aucun témoignage trouvé
                                    </TableCell>
                                </TableRow>
                            ) : (
                                testimonials.map((testimonial) => (
                                    <TableRow key={testimonial._id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="w-10 h-10">
                                                    <AvatarImage src={testimonial.avatar} />
                                                    <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white">
                                                        {testimonial.author.charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-semibold text-[#010B40] dark:text-white">
                                                        {testimonial.author}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {testimonial.role}
                                                        {testimonial.company && ` · ${testimonial.company}`}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-sm line-clamp-2 max-w-md">
                                                {testimonial.content}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <StarRating rating={testimonial.rating} />
                                        </TableCell>
                                        <TableCell>
                                            {testimonial.isPublished ? (
                                                <Badge className="bg-green-100 text-green-700">
                                                    <CheckCircle className="w-3 h-3 mr-1" />
                                                    Publié
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-gray-500">
                                                    <EyeOff className="w-3 h-3 mr-1" />
                                                    Brouillon
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {testimonial.isFeatured ? (
                                                <Badge className="bg-amber-100 text-amber-700">
                                                    <Star className="w-3 h-3 mr-1 fill-amber-700" />
                                                    En avant
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-gray-500">
                                                    <StarOff className="w-3 h-3 mr-1" />
                                                    Normal
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {new Date(testimonial.createdAt).toLocaleDateString('fr-FR')}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/temoignages/${testimonial._id}`}>
                                                            <Eye className="w-4 h-4 mr-2" />
                                                            Voir détails
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/temoignages/${testimonial._id}/edit`}>
                                                            <Edit className="w-4 h-4 mr-2" />
                                                            Modifier
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleTogglePublish(testimonial._id, testimonial.isPublished)}>
                                                        {testimonial.isPublished ? (
                                                            <>
                                                                <EyeOff className="w-4 h-4 mr-2" />
                                                                Dépublier
                                                            </>
                                                        ) : (
                                                            <>
                                                                <EyeIcon className="w-4 h-4 mr-2" />
                                                                Publier
                                                            </>
                                                        )}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleToggleFeature(testimonial._id, testimonial.isFeatured)}>
                                                        {testimonial.isFeatured ? (
                                                            <>
                                                                <StarOff className="w-4 h-4 mr-2" />
                                                                Retirer des favoris
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Star className="w-4 h-4 mr-2" />
                                                                Mettre en avant
                                                            </>
                                                        )}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            setSelectedTestimonial(testimonial);
                                                            setDeleteDialogOpen(true);
                                                        }}
                                                        className="text-red-600"
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        Supprimer
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Pagination */}
            {pagination.pages > 1 && !loading && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-500">
                        Affichage de {(pagination.page - 1) * pagination.limit + 1} à {Math.min(pagination.page * pagination.limit, pagination.total)} sur {pagination.total} témoignages
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                            disabled={pagination.page <= 1}
                        >
                            Précédent
                        </Button>
                        <span className="flex items-center px-4 text-sm">
                            Page {pagination.page} sur {pagination.pages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                            disabled={pagination.page >= pagination.pages}
                        >
                            Suivant
                        </Button>
                    </div>
                </div>
            )}

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer le témoignage de{' '}
                            <strong>{selectedTestimonial?.author}</strong> ?
                            Cette action est irréversible.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={actionLoading}
                            className="bg-red-600 text-white hover:bg-red-700"
                        >
                            {actionLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}