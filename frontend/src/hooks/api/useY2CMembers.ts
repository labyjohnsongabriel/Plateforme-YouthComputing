import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { y2cService } from '@/services/y2c.service'
import toast from 'react-hot-toast'

export const useY2CMembers = () => {
    const queryClient = useQueryClient()

    const members = useQuery({
        queryKey: ['y2c-members'],
        queryFn: y2cService.getMembers,
    })

    const activities = useQuery({
        queryKey: ['y2c-activities'],
        queryFn: y2cService.getActivities,
    })

    const events = useQuery({
        queryKey: ['y2c-events'],
        queryFn: y2cService.getEvents,
    })

    const registerMember = useMutation({
        mutationFn: y2cService.register,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['y2c-members'] })
            toast.success('Inscription réussie ! Bienvenue dans la communauté Y2C')
        },
        onError: () => {
            toast.error('Erreur lors de l\'inscription')
        },
    })

    const updateMember = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            y2cService.updateMember(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['y2c-members'] })
            toast.success('Membre mis à jour')
        },
        onError: () => {
            toast.error('Erreur lors de la mise à jour')
        },
    })

    return {
        members,
        activities,
        events,
        registerMember,
        updateMember,
    }
}