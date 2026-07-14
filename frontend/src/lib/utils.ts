// src/lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ──────────────────────────────────────────────────────────────────────────────
// Formatage des dates
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Formate une date au format local français
 * @example formatDate('2024-02-15') // "15 février 2024"
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Formate une date avec l'heure
 * @example formatDateTime('2024-02-15T14:30:00') // "15 février 2024 à 14:30"
 */
export function formatDateTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Formate une date relative (il y a X minutes/heures/jours)
 * @example formatRelativeTime('2024-02-15T14:30:00') // "Il y a 2 heures"
 */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const past = new Date(date)
  const diffMs = now.getTime() - past.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)

  if (diffSecs < 60) return 'À l\'instant'
  if (diffMins < 60) return `Il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`
  if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`
  if (diffDays < 7) return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`
  if (diffWeeks < 4) return `Il y a ${diffWeeks} semaine${diffWeeks > 1 ? 's' : ''}`
  if (diffMonths < 12) return `Il y a ${diffMonths} mois`
  return `Il y a ${diffYears} an${diffYears > 1 ? 's' : ''}`
}

/**
 * Formate une durée en minutes en format lisible
 * @example formatReadTime(15) // "15 min de lecture"
 * @example formatReadTime(90) // "1h 30 min"
 */
export function formatReadTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min de lecture`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (remainingMinutes === 0) return `${hours}h de lecture`
  return `${hours}h ${remainingMinutes} min de lecture`
}

// ──────────────────────────────────────────────────────────────────────────────
// Formatage des nombres
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Formate un nombre avec des séparateurs de milliers
 * @example formatNumber(1234567) // "1 234 567"
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('fr-FR')
}

/**
 * Formate un prix en Ariary (MGA)
 * @example formatPrice(2500000) // "2 500 000 Ar"
 */
export function formatPrice(price: number): string {
  return `${formatNumber(price)} Ar`
}

/**
 * Abrège un grand nombre (K, M, B)
 * @example formatCompactNumber(1500) // "1.5K"
 * @example formatCompactNumber(2500000) // "2.5M"
 */
export function formatCompactNumber(num: number): string {
  if (num < 1000) return num.toString()
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`
  if (num < 1000000000) return `${(num / 1000000).toFixed(1)}M`
  return `${(num / 1000000000).toFixed(1)}B`
}

// ──────────────────────────────────────────────────────────────────────────────
// Manipulation des chaînes
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Tronque un texte à une longueur maximale
 * @example truncateText("Lorem ipsum dolor sit amet", 10) // "Lorem ips..."
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}

/**
 * Convertit une chaîne en slug URL-friendly
 * @example slugify("Mon Article Génial!") // "mon-article-genial"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Met la première lettre d'une chaîne en majuscule
 * @example capitalize("bonjour") // "Bonjour"
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

// ──────────────────────────────────────────────────────────────────────────────
// Validation
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Vérifie si une chaîne est un email valide
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Vérifie si une chaîne est un numéro de téléphone malgache valide
 * Formats acceptés: 0341234567, +261341234567, 034 12 345 67
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^(?:(?:\+|00)261|0)(?:32|33|34|38|39)\d{7}$/
  const cleaned = phone.replace(/\s/g, '')
  return phoneRegex.test(cleaned)
}

// ──────────────────────────────────────────────────────────────────────────────
// Couleurs et thèmes
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Génère une couleur aléatoire basée sur une chaîne (pour les avatars)
 */
export function stringToColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = hash % 360
  return `hsl(${hue}, 70%, 50%)`
}

/**
 * Retourne une classe Tailwind basée sur une catégorie d'article
 */
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    actualite: 'bg-blue-500',
    evenement: 'bg-purple-500',
    ressource: 'bg-green-500',
    tutoriel: 'bg-orange-500',
    annonce: 'bg-red-500',
    formation: 'bg-indigo-500',
    communaute: 'bg-pink-500',
    autre: 'bg-gray-500',
  }
  return colors[category] || colors.autre
}

/**
 * Retourne le libellé d'une catégorie
 */
export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    actualite: 'Actualités',
    evenement: 'Événements',
    ressource: 'Ressources',
    tutoriel: 'Tutoriels',
    annonce: 'Annonces',
    formation: 'Formations',
    communaute: 'Communauté',
    autre: 'Autre',
  }
  return labels[category] || category
}

// ──────────────────────────────────────────────────────────────────────────────
// Navigation et URLs
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Construit une URL avec paramètres de requête
 */
export function buildUrl(baseUrl: string, params: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(baseUrl, window.location.origin)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, String(value))
    }
  })
  return url.pathname + url.search
}

// ──────────────────────────────────────────────────────────────────────────────
// Copie et partage
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Copie du texte dans le presse-papier
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/**
 * Partage une URL via l'API Web Share
 */
export async function shareContent(title: string, text: string, url: string): Promise<boolean> {
  if (typeof window !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url })
      return true
    } catch {
      return false
    }
  }
  return false
}

// ──────────────────────────────────────────────────────────────────────────────
// Gestion des erreurs
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Formate un message d'erreur pour l'affichage
 */
export function formatErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message)
  }
  return 'Une erreur inattendue est survenue'
}