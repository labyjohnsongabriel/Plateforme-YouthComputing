'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formationRegistrationSchema, FormationRegistrationInput } from '@/lib/validators'
import { useToast } from '@/hooks/ui/useToast'

interface InscriptionFormProps {
    formationId: string
    sessionId: string
    onSuccess?: () => void
}

export function InscriptionForm({ formationId, sessionId, onSuccess }: InscriptionFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { success, error } = useToast()

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<FormationRegistrationInput>({
        resolver: zodResolver(formationRegistrationSchema),
    })

    const onSubmit = async (data: FormationRegistrationInput) => {
        setIsSubmitting(true)
        try {
            // API call here
            await new Promise(resolve => setTimeout(resolve, 1500))
            success('Inscription réussie ! Vous recevrez un email de confirmation.')
            reset()
            onSuccess?.()
        } catch (err) {
            error("Erreur lors de l'inscription")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
                <Label htmlFor="userName">Nom complet *</Label>
                <Input
                    id="userName"
                    placeholder="Votre nom complet"
                    {...register('userName')}
                />
                {errors.userName && (
                    <p className="mt-1 text-sm text-red-500">{errors.userName.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="userEmail">Email *</Label>
                <Input
                    id="userEmail"
                    type="email"
                    placeholder="votre@email.com"
                    {...register('userEmail')}
                />
                {errors.userEmail && (
                    <p className="mt-1 text-sm text-red-500">{errors.userEmail.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="userPhone">Téléphone *</Label>
                <Input
                    id="userPhone"
                    placeholder="+261 XX XXX XX"
                    {...register('userPhone')}
                />
                {errors.userPhone && (
                    <p className="mt-1 text-sm text-red-500">{errors.userPhone.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="motivation">Motivation *</Label>
                <Textarea
                    id="motivation"
                    placeholder="Pourquoi souhaitez-vous suivre cette formation ?"
                    rows={4}
                    {...register('motivation')}
                />
                {errors.motivation && (
                    <p className="mt-1 text-sm text-red-500">{errors.motivation.message}</p>
                )}
            </div>

            <Button type="submit" variant="gradient" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Inscription en cours...
                    </>
                ) : (
                    "S'inscrire"
                )}
            </Button>
        </form>
    )
}