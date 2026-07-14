// src/hooks/useFormations.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formationsService } from '@/services/formations.service';
import toast from 'react-hot-toast';
import type { Formation, FormationFilters } from '@/types/formation.types';

export const useFormations = () => {
    const queryClient = useQueryClient();

    // ─── QUERIES ──────────────────────────────────────────────────────────

    /**
     * Récupérer toutes les formations avec filtres
     */
    const useGetFormations = (filters?: FormationFilters) => {
        return useQuery({
            queryKey: ['formations', filters],
            queryFn: () => formationsService.getFormations(filters),
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes
            retry: 2,
            retryDelay: 1000,
            // ✅ Gestion des erreurs
            onError: (error: any) => {
                console.error('❌ Error fetching formations:', error);
                // Ne pas afficher de toast si c'est une erreur réseau (déjà gérée par le service)
                if (error.response?.status !== 404) {
                    toast.error('Erreur lors du chargement des formations');
                }
            },
        });
    };

    /**
     * Récupérer une formation par ID
     */
    const useGetFormationById = (id: string) => {
        return useQuery({
            queryKey: ['formation', id],
            queryFn: () => formationsService.getFormationById(id),
            enabled: !!id && id !== 'new',
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            onError: (error: any) => {
                console.error(`❌ Error fetching formation ${id}:`, error);
                if (error.response?.status === 404) {
                    toast.error('Formation non trouvée');
                } else {
                    toast.error('Erreur lors du chargement de la formation');
                }
            },
        });
    };

    /**
     * Récupérer une formation par slug
     */
    const useGetFormationBySlug = (slug: string) => {
        return useQuery({
            queryKey: ['formation', 'slug', slug],
            queryFn: () => formationsService.getFormationBySlug(slug),
            enabled: !!slug,
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            onError: (error: any) => {
                console.error(`❌ Error fetching formation by slug ${slug}:`, error);
                toast.error('Formation non trouvée');
            },
        });
    };

    /**
     * Récupérer les formations en vedette
     */
    const useGetFeaturedFormations = (limit: number = 6) => {
        return useQuery({
            queryKey: ['formations', 'featured', limit],
            queryFn: () => formationsService.getFeaturedFormations(limit),
            staleTime: 10 * 60 * 1000, // 10 minutes
            gcTime: 30 * 60 * 1000, // 30 minutes
        });
    };

    /**
     * Récupérer les catégories des formations
     */
    const useGetFormationCategories = () => {
        return useQuery({
            queryKey: ['formations', 'categories'],
            queryFn: () => formationsService.getFormationCategories(),
            staleTime: 30 * 60 * 1000, // 30 minutes
            gcTime: 60 * 60 * 1000, // 1 heure
        });
    };

    /**
     * Récupérer les statistiques d'une formation
     */
    const useGetFormationStats = (id: string) => {
        return useQuery({
            queryKey: ['formation', id, 'stats'],
            queryFn: () => formationsService.getFormationStats(id),
            enabled: !!id,
            staleTime: 2 * 60 * 1000, // 2 minutes
            gcTime: 5 * 60 * 1000, // 5 minutes
        });
    };

    /**
     * Récupérer les étudiants d'une formation
     */
    const useGetFormationStudents = (id: string, filters?: { page?: number; limit?: number; status?: string }) => {
        return useQuery({
            queryKey: ['formation', id, 'students', filters],
            queryFn: () => formationsService.getFormationStudents(id, filters),
            enabled: !!id,
            staleTime: 1 * 60 * 1000, // 1 minute
        });
    };

    /**
     * Récupérer les sessions d'une formation
     */
    const useGetFormationSessions = (id: string, filters?: { status?: string; page?: number; limit?: number }) => {
        return useQuery({
            queryKey: ['formation', id, 'sessions', filters],
            queryFn: () => formationsService.getFormationSessions(id, filters),
            enabled: !!id,
            staleTime: 1 * 60 * 1000,
        });
    };

    // ─── MUTATIONS ──────────────────────────────────────────────────────

    /**
     * Créer une formation
     */
    const useCreateFormation = () => {
        return useMutation({
            mutationFn: (data: Partial<Formation>) => formationsService.createFormation(data),
            onSuccess: (data) => {
                // ✅ Invalider les requêtes liées
                queryClient.invalidateQueries({ queryKey: ['formations'] });
                queryClient.invalidateQueries({ queryKey: ['formations', 'featured'] });
                queryClient.invalidateQueries({ queryKey: ['formations', 'categories'] });
                
                toast.success('✅ Formation créée avec succès');
            },
            onError: (error: any) => {
                console.error('❌ Error creating formation:', error);
                const message = error.response?.data?.message || 'Erreur lors de la création de la formation';
                toast.error(message);
            },
        });
    };

    /**
     * Mettre à jour une formation
     */
    const useUpdateFormation = () => {
        return useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<Formation> }) => 
                formationsService.updateFormation(id, data),
            onSuccess: (data, variables) => {
                // ✅ Invalider les requêtes liées
                queryClient.invalidateQueries({ queryKey: ['formations'] });
                queryClient.invalidateQueries({ queryKey: ['formation', variables.id] });
                queryClient.invalidateQueries({ queryKey: ['formation', 'slug'] });
                queryClient.invalidateQueries({ queryKey: ['formations', 'featured'] });
                
                toast.success('✅ Formation mise à jour avec succès');
            },
            onError: (error: any) => {
                console.error('❌ Error updating formation:', error);
                const message = error.response?.data?.message || 'Erreur lors de la mise à jour';
                toast.error(message);
            },
        });
    };

    /**
     * Supprimer une formation
     */
    const useDeleteFormation = () => {
        return useMutation({
            mutationFn: (id: string) => formationsService.deleteFormation(id),
            onSuccess: (_, id) => {
                // ✅ Invalider les requêtes liées
                queryClient.invalidateQueries({ queryKey: ['formations'] });
                queryClient.invalidateQueries({ queryKey: ['formation', id] });
                queryClient.invalidateQueries({ queryKey: ['formations', 'featured'] });
                queryClient.invalidateQueries({ queryKey: ['formations', 'categories'] });
                
                toast.success('✅ Formation supprimée avec succès');
            },
            onError: (error: any) => {
                console.error('❌ Error deleting formation:', error);
                const message = error.response?.data?.message || 'Erreur lors de la suppression';
                toast.error(message);
            },
        });
    };

    /**
     * Publier/Dépublier une formation
     */
    const useTogglePublish = () => {
        return useMutation({
            mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
                formationsService.toggleFormationStatus(id, isPublished),
            onSuccess: (data) => {
                if (data) {
                    queryClient.invalidateQueries({ queryKey: ['formations'] });
                    queryClient.invalidateQueries({ queryKey: ['formation', data._id] });
                    queryClient.invalidateQueries({ queryKey: ['formations', 'featured'] });
                    
                    toast.success(`Formation ${data.isPublished ? 'publiée' : 'dépubliée'} avec succès`);
                }
            },
            onError: (error: any) => {
                console.error('❌ Error toggling publish status:', error);
                toast.error('Erreur lors du changement de statut');
            },
        });
    };

    /**
     * Mettre en avant une formation
     */
    const useToggleFeatured = () => {
        return useMutation({
            mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
                formationsService.toggleFormationFeatured(id, isFeatured),
            onSuccess: (data) => {
                if (data) {
                    queryClient.invalidateQueries({ queryKey: ['formations'] });
                    queryClient.invalidateQueries({ queryKey: ['formation', data._id] });
                    queryClient.invalidateQueries({ queryKey: ['formations', 'featured'] });
                    
                    toast.success(`Formation ${data.isFeatured ? 'mise en avant' : 'retirée des favoris'}`);
                }
            },
            onError: (error: any) => {
                console.error('❌ Error toggling featured status:', error);
                toast.error('Erreur lors du changement de statut');
            },
        });
    };

    /**
     * Dupliquer une formation
     */
    const useDuplicateFormation = () => {
        return useMutation({
            mutationFn: (id: string) => formationsService.duplicateFormation(id),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['formations'] });
                toast.success('✅ Formation dupliquée avec succès');
            },
            onError: (error: any) => {
                console.error('❌ Error duplicating formation:', error);
                toast.error('Erreur lors de la duplication');
            },
        });
    };

    // ─── EXPORT ───────────────────────────────────────────────────────────

    return {
        // Queries
        useGetFormations,
        useGetFormationById,
        useGetFormationBySlug,
        useGetFeaturedFormations,
        useGetFormationCategories,
        useGetFormationStats,
        useGetFormationStudents,
        useGetFormationSessions,
        
        // Mutations
        useCreateFormation,
        useUpdateFormation,
        useDeleteFormation,
        useTogglePublish,
        useToggleFeatured,
        useDuplicateFormation,
    };
};

// ─── HOOKS INDIVIDUELS (Optionnel) ──────────────────────────────────────

/**
 * Hook simplifié pour récupérer toutes les formations
 * Utilisation: const { data, isLoading, error } = useAllFormations()
 */
export const useAllFormations = (filters?: FormationFilters) => {
    const { useGetFormations } = useFormations();
    return useGetFormations(filters);
};

/**
 * Hook simplifié pour récupérer une formation par ID
 * Utilisation: const { data, isLoading, error } = useFormationById('123')
 */
export const useFormationById = (id: string) => {
    const { useGetFormationById } = useFormations();
    return useGetFormationById(id);
};

/**
 * Hook simplifié pour récupérer une formation par slug
 * Utilisation: const { data, isLoading, error } = useFormationBySlug('slug')
 */
export const useFormationBySlug = (slug: string) => {
    const { useGetFormationBySlug } = useFormations();
    return useGetFormationBySlug(slug);
};

export default useFormations;