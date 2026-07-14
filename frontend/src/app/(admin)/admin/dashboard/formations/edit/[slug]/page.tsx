'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Eye, Search, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Données de démonstration pour l'admin
const adminFormations = [
    {
        id: '1',
        title: 'Développement Web Full-Stack',
        category: 'Programmation',
        status: 'Publiée',
        students: 45,
        price: 150000,
        createdAt: '2024-01-15',
    },
    {
        id: '2',
        title: 'Data Science & IA',
        category: 'Data',
        status: 'Publiée',
        students: 32,
        price: 200000,
        createdAt: '2024-02-01',
    },
    {
        id: '3',
        title: 'Marketing Digital',
        category: 'Marketing',
        status: 'Brouillon',
        students: 0,
        price: 120000,
        createdAt: '2024-03-10',
    },
]

export default function AdminFormationsPage() {
    const [searchTerm, setSearchTerm] = useState('')

    const filteredFormations = adminFormations.filter((formation) =>
        formation.title.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="p-6">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#010B40]">Gestion des formations</h1>
                    <p className="text-gray-600">Créez, modifiez et gérez toutes vos formations</p>
                </div>
                <Button className="bg-[#F13544] hover:bg-[#F13544]/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle formation
                </Button>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="mb-6 flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                placeholder="Rechercher une formation..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Titre</TableHead>
                                    <TableHead>Catégorie</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead>Étudiants</TableHead>
                                    <TableHead>Prix</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFormations.map((formation) => (
                                    <TableRow key={formation.id}>
                                        <TableCell className="font-medium">{formation.title}</TableCell>
                                        <TableCell>{formation.category}</TableCell>
                                        <TableCell>
                                            <Badge
                                                className={
                                                    formation.status === 'Publiée'
                                                        ? 'bg-green-500'
                                                        : 'bg-yellow-500'
                                                }
                                            >
                                                {formation.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{formation.students}</TableCell>
                                        <TableCell>{formation.price.toLocaleString()} Ar</TableCell>
                                        <TableCell>{formation.createdAt}</TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Voir
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Modifier
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Supprimer
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}