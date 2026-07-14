'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { y2cRegistrationSchema, Y2CRegistrationInput } from '@/lib/validators'
import { useToast } from '@/hooks/ui/useToast'
import { PAYMENT_METHODS } from '@/lib/constants'

export function Y2CMemberForm() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [step, setStep] = useState(1)
    const { success, error } = useToast()

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<Y2CRegistrationInput & { paymentMethod: string }>({
        resolver: zodResolver(y2cRegistrationSchema.extend({ paymentMethod: z.string() })),
    })

    const onSubmit = async (data: any) => {
        if (step === 1) {
            setStep(2)
            return
        }

        setIsSubmitting(true)
        try {
            await new Promise(resolve => setTimeout(resolve, 1500))
            success('Adhésion réussie ! Bienvenue dans la communauté Y2C')
        } catch (err) {
            error("Erreur lors de l'adhésion")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {step === 1 && (
                <>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <Label htmlFor="name">Nom complet *</Label>
                            <Input id="name" placeholder="Votre nom" {...register('name')} />
                            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
                        </div>
                        <div>
                            <Label htmlFor="email">Email *</Label>
                            <Input id="email" type="email" placeholder="votre@email.com" {...register('email')} />
                            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="phone">Téléphone *</Label>
                        <Input id="phone" placeholder="+261 XX XXX XX" {...register('phone')} />
                        {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <Label htmlFor="studentId">Carte d'étudiant (optionnel)</Label>
                            <Input id="studentId" placeholder="Numéro d'étudiant" {...register('studentId')} />
                        </div>
                        <div>
                            <Label htmlFor="institution">Institution (optionnel)</Label>
                            <Input id="institution" placeholder="Votre institution" {...register('institution')} />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="motivation">Motivation *</Label>
                        <Textarea
                            id="motivation"
                            placeholder="Pourquoi voulez-vous rejoindre Y2C ?"
                            rows={4}
                            {...register('motivation')}
                        />
                        {errors.motivation && <p className="mt-1 text-sm text-red-500">{errors.motivation.message}</p>}
                    </div>
                </>
            )}

            {step === 2 && (
                <>
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                        <p className="text-sm text-gray-600">Cotisation annuelle</p>
                        <p className="text-3xl font-bold text-secondary-fuchsia">25 000 Ar</p>
                    </div>

                    <div>
                        <Label>Mode de paiement *</Label>
                        <div className="mt-2 grid gap-3">
                            {PAYMENT_METHODS.map((method) => (
                                <label
                                    key={method.id}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-gray-50"
                                >
                                    <input
                                        type="radio"
                                        value={method.id}
                                        {...register('paymentMethod')}
                                        className="h-4 w-4 text-secondary-fuchsia"
                                    />
                                    <span className="text-xl">{method.icon}</span>
                                    <span className="font-medium">{method.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </>
            )}

            <div className="flex gap-3">
                {step === 2 && (
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                        Retour
                    </Button>
                )}
                <Button type="submit" variant="gradient" className="flex-1" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Traitement en cours...
                        </>
                    ) : step === 1 ? (
                        'Continuer'
                    ) : (
                        <>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Payer et adhérer
                        </>
                    )}
                </Button>
            </div>
        </form>
    )
}