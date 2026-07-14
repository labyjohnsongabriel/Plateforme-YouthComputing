import { z } from 'zod'

export const loginSchema = z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
})

export const registerSchema = z.object({
    firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
    lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
    email: z.string().email('Email invalide'),
    phone: z.string().min(10, 'Numéro de téléphone invalide'),
    password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
})

export const contactSchema = z.object({
    name: z.string().min(2, 'Nom requis'),
    email: z.string().email('Email invalide'),
    subject: z.string().min(5, 'Sujet requis'),
    message: z.string().min(10, 'Message trop court'),
})

export const formationRegistrationSchema = z.object({
    userName: z.string().min(2, 'Nom requis'),
    userEmail: z.string().email('Email invalide'),
    userPhone: z.string().min(10, 'Téléphone requis'),
    motivation: z.string().min(20, 'Veuillez expliquer votre motivation'),
})

export const y2cRegistrationSchema = z.object({
    name: z.string().min(2, 'Nom requis'),
    email: z.string().email('Email invalide'),
    phone: z.string().min(10, 'Téléphone requis'),
    studentId: z.string().optional(),
    institution: z.string().optional(),
    motivation: z.string().min(20, 'Veuillez expliquer votre motivation'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ContactInput = z.infer<typeof contactSchema>
export type FormationRegistrationInput = z.infer<typeof formationRegistrationSchema>
export type Y2CRegistrationInput = z.infer<typeof y2cRegistrationSchema>