// src/app/(admin)/admin/profiles/page.tsx
'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Users,
  UserPlus,
  Edit,
  Trash2,
  Mail,
  Shield,
  UserCog,
  UserCheck,
  UserX,
  MoreVertical,
  Loader2,
  X,
  Eye,
  RefreshCw,
  CheckCircle,
  XCircle,
  MapPin,
  Briefcase,
  Camera,
  Upload,
  Calendar,
  Building,
  Globe,
  Linkedin,
  Twitter,
  Github,
  Phone,
  Award,
  Crown,
  Clock,
  User,
  FileText,
  Settings,
  Sparkles,
  TrendingUp,
  Star,
  Heart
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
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
import { useSocket } from '@/contexts/SocketContext';
import { usersService } from '@/services/users.service';
import type { User } from '@/types/user.types';
import { motion, AnimatePresence } from 'framer-motion';

const roleColors = {
  super_admin: { bg: 'bg-gradient-to-r from-red-500 to-pink-500 text-white', badge: 'red' },
  admin: { bg: 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white', badge: 'purple' },
  editor: { bg: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white', badge: 'blue' },
  user: { bg: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white', badge: 'gray' },
  contributor: { bg: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white', badge: 'green' },
};

const roleLabels = {
  super_admin: 'Super Admin',
  admin: 'Administrateur',
  editor: 'Éditeur',
  user: 'Membre',
  contributor: 'Contributeur',
};

const roleIcons = {
  super_admin: Crown,
  admin: Shield,
  editor: Edit,
  user: UserCheck,
  contributor: Award,
};

// ✅ Interface étendue avec les champs manquants
interface ExtendedUser extends User {
  title?: string;
  department?: string;
  company?: string;
  location?: string;
  bio?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  github?: string;
  phone?: string;
  skills?: string[];
  experience?: number;
  joinDate?: string;
  lastActive?: string;
  onlineStatus?: 'online' | 'offline' | 'busy' | 'away';
}

export default function AdminProfilesPage() {
  const [profiles, setProfiles] = useState<ExtendedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<ExtendedUser | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { isConnected } = useSocket();

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const filters: any = {
        page: pagination.page,
        limit: pagination.limit
      };
      if (searchTerm) filters.search = searchTerm;
      if (selectedRole !== 'all') filters.role = selectedRole;
      if (selectedStatus !== 'all') filters.isActive = selectedStatus === 'active';

      const response = await usersService.getUsers(filters);
      setProfiles(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error loading profiles:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les profils',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, searchTerm, selectedRole, selectedStatus, toast]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // ✅ Écouter les événements WebSocket
  useEffect(() => {
    if (!isConnected) return;

    const handleProfileUpdate = (event: CustomEvent) => {
      const data = event.detail;
      toast({
        title: 'Mise à jour',
        description: data.message || 'Profil mis à jour',
      });
      loadProfiles();
    };

    const handleNewProfile = (event: CustomEvent) => {
      const data = event.detail;
      toast({
        title: 'Nouveau profil',
        description: `${data.user?.firstName || ''} ${data.user?.lastName || ''} a rejoint l'équipe`,
      });
      loadProfiles();
    };

    window.addEventListener('profile-updated', handleProfileUpdate as EventListener);
    window.addEventListener('profile-created', handleNewProfile as EventListener);

    return () => {
      window.removeEventListener('profile-updated', handleProfileUpdate as EventListener);
      window.removeEventListener('profile-created', handleNewProfile as EventListener);
    };
  }, [isConnected, loadProfiles, toast]);

  // ✅ Filtered profiles avec useMemo
  const filteredProfiles = useMemo(() => {
    let result = profiles;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (profile) =>
          profile.firstName?.toLowerCase().includes(term) ||
          profile.lastName?.toLowerCase().includes(term) ||
          profile.email?.toLowerCase().includes(term) ||
          profile.title?.toLowerCase().includes(term) ||
          profile.department?.toLowerCase().includes(term)
      );
    }

    if (selectedRole !== 'all') {
      result = result.filter((profile) => profile.role === selectedRole);
    }

    if (selectedStatus !== 'all') {
      const isActive = selectedStatus === 'active';
      result = result.filter((profile) => profile.isActive === isActive);
    }

    return result;
  }, [profiles, searchTerm, selectedRole, selectedStatus]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'Erreur',
          description: 'L\'image ne doit pas dépasser 5MB',
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadAvatar = async () => {
    if (!selectedFile || !selectedProfile) return;

    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      await usersService.uploadAvatar(selectedProfile._id, formData);
      
      toast({
        title: 'Succès',
        description: 'Photo de profil mise à jour avec succès',
      });
      
      setAvatarDialogOpen(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      loadProfiles();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de télécharger la photo',
        variant: 'destructive',
      });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDeleteProfile = async () => {
    if (!selectedProfile) return;

    setActionLoading(true);
    try {
      await usersService.deleteUser(selectedProfile._id);
      toast({ title: 'Succès', description: 'Profil supprimé avec succès' });
      loadProfiles();
      setDeleteDialogOpen(false);
      setSelectedProfile(null);
    } catch (error) {
      console.error('Error deleting profile:', error);
      toast({ title: 'Erreur', description: 'Impossible de supprimer le profil', variant: 'destructive' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (profile: ExtendedUser) => {
    setActionLoading(true);
    try {
      await usersService.toggleUserStatus(profile._id);
      toast({ 
        title: 'Succès', 
        description: profile.isActive ? 'Profil désactivé' : 'Profil activé' 
      });
      loadProfiles();
    } catch (error) {
      console.error('Error toggling status:', error);
      toast({ title: 'Erreur', description: 'Impossible de modifier le statut', variant: 'destructive' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeRole = async (profile: ExtendedUser, newRole: string) => {
    setActionLoading(true);
    try {
      await usersService.updateUserRole(profile._id, newRole);
      toast({ 
        title: 'Succès', 
        description: `Rôle modifié en ${roleLabels[newRole as keyof typeof roleLabels]}` 
      });
      loadProfiles();
    } catch (error) {
      console.error('Error changing role:', error);
      toast({ title: 'Erreur', description: 'Impossible de modifier le rôle', variant: 'destructive' });
    } finally {
      setActionLoading(false);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return '—';
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}j`;
    return formatDate(dateString);
  };

  const stats = {
    total: pagination.total || profiles.length,
    active: profiles.filter(p => p.isActive).length,
    inactive: profiles.filter(p => !p.isActive).length,
    admins: profiles.filter(p => p.role === 'admin' || p.role === 'super_admin').length,
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedRole('all');
    setSelectedStatus('all');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div className="min-h-screen p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white"
      >
        <div className="absolute top-0 right-0 w-64 h-64 translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 -translate-x-1/2 translate-y-1/2 rounded-full bg-white/5 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-[#F13544]" />
              <span className="text-sm font-medium text-white/80">Gestion des équipes</span>
              {isConnected && (
                <span className="flex items-center gap-1.5 text-xs bg-emerald-500/20 px-2.5 py-0.5 rounded-full text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold md:text-4xl">Équipe & Membres</h1>
            <p className="mt-2 text-white/70">Gérez les profils professionnels de votre équipe</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={loadProfiles}
              disabled={loading}
              className="text-white bg-white/10 border-white/20 hover:bg-white/20"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Actualiser
            </Button>
            <Link href="/admin/profiles/nouveau">
              <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg">
                <UserPlus className="w-4 h-4 mr-2" />
                Ajouter un membre
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total membres', value: stats.total, icon: Users, color: 'from-blue-500 to-blue-600' },
          { label: 'Membres actifs', value: stats.active, icon: UserCheck, color: 'from-green-500 to-green-600' },
          { label: 'Membres inactifs', value: stats.inactive, icon: UserX, color: 'from-red-500 to-red-600' },
          { label: 'Administrateurs', value: stats.admins, icon: Shield, color: 'from-purple-500 to-purple-600' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="transition-all duration-300 border-0 shadow-sm hover:shadow-lg">
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#010B40]">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stat.value}
                  </p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
              <Input
                placeholder="Rechercher par nom, email, département..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-gray-50 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
              />
            </div>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="w-[180px] bg-gray-50 border-gray-200">
                <SelectValue placeholder="Filtrer par rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les rôles</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="admin">Administrateurs</SelectItem>
                <SelectItem value="editor">Éditeurs</SelectItem>
                <SelectItem value="user">Membres</SelectItem>
                <SelectItem value="contributor">Contributeurs</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-[180px] bg-gray-50 border-gray-200">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actifs</SelectItem>
                <SelectItem value="inactive">Inactifs</SelectItem>
              </SelectContent>
            </Select>
            {(searchTerm || selectedRole !== 'all' || selectedStatus !== 'all') && (
              <Button variant="ghost" onClick={resetFilters} className="text-[#F13544]">
                <X className="w-4 h-4 mr-2" />
                Réinitialiser
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Profiles Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="wait">
          {filteredProfiles.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center col-span-full"
            >
              <div className="flex flex-col items-center gap-4">
                <Users className="w-16 h-16 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-600">Aucun membre trouvé</h3>
                <p className="text-sm text-gray-400">Essayez de modifier vos filtres de recherche</p>
              </div>
            </motion.div>
          ) : (
            filteredProfiles.map((profile, index) => {
              const RoleIcon = roleIcons[profile.role as keyof typeof roleIcons] || Users;
              const isOnline = profile.onlineStatus === 'online';
              
              return (
                <motion.div
                  key={profile._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                >
                  <Card className="overflow-hidden transition-all duration-300 bg-white border-0 shadow-sm group hover:shadow-xl">
                    {/* Cover Image */}
                    <div className="relative h-20 bg-gradient-to-r from-[#010B40] to-[#F13544]">
                      <div className="absolute inset-0 bg-black/10"></div>
                      <div className="absolute flex gap-1 top-2 right-2">
                        <Badge className={`${roleColors[profile.role as keyof typeof roleColors]?.bg || 'bg-gray-500 text-white'} border-0`}>
                          <RoleIcon className="w-3 h-3 mr-1" />
                          {roleLabels[profile.role as keyof typeof roleLabels] || profile.role}
                        </Badge>
                        {isOnline && (
                          <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            En ligne
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Avatar */}
                    <div className="relative px-4">
                      <div 
                        className="relative w-20 h-20 -mt-10 transition-all border-4 border-white rounded-full shadow-lg cursor-pointer group/avatar hover:scale-105"
                        onClick={() => {
                          setSelectedProfile(profile);
                          setAvatarDialogOpen(true);
                        }}
                      >
                        <Avatar className="w-full h-full">
                          <AvatarImage src={profile.avatar as string} className="object-cover" />
                          <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white text-xl font-bold">
                            {getInitials(profile.firstName, profile.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute inset-0 flex items-center justify-center transition-opacity rounded-full opacity-0 bg-black/50 group-hover/avatar:opacity-100">
                          <Camera className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Profile Info */}
                    <CardContent className="pt-2 pb-4">
                      <div className="space-y-2">
                        <div>
                          <h3 className="font-semibold text-[#010B40] text-base truncate">
                            {profile.firstName} {profile.lastName}
                          </h3>
                          {profile.title && (
                            <p className="flex items-center gap-1 text-xs text-gray-500">
                              <Briefcase className="w-3 h-3" />
                              {profile.title}
                            </p>
                          )}
                          {profile.department && (
                            <p className="flex items-center gap-1 text-xs text-gray-500">
                              <Building className="w-3 h-3" />
                              {profile.department}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <Mail className="flex-shrink-0 w-3 h-3 text-gray-400" />
                          <span className="text-gray-600 truncate">{profile.email}</span>
                        </div>

                        {profile.location && (
                          <div className="flex items-center gap-2 text-xs">
                            <MapPin className="flex-shrink-0 w-3 h-3 text-gray-400" />
                            <span className="text-gray-600 truncate">{profile.location}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            {profile.isActive ? (
                              <Badge className="text-green-700 bg-green-100 border-0">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Actif
                              </Badge>
                            ) : (
                              <Badge className="text-red-700 bg-red-100 border-0">
                                <XCircle className="w-3 h-3 mr-1" />
                                Inactif
                              </Badge>
                            )}
                          </div>
                          <span className="text-[10px] text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {profile.lastActive ? getTimeAgo(profile.lastActive) : formatDate(profile.createdAt)}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs border-gray-200 hover:bg-gray-50 hover:border-[#F13544] hover:text-[#F13544] transition-all"
                            onClick={() => {
                              setSelectedProfile(profile);
                              setProfileDialogOpen(true);
                            }}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Profil
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="icon" className="w-8 h-8 border-gray-200">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/profiles/${profile._id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Modifier
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleToggleStatus(profile)}>
                                {profile.isActive ? (
                                  <>
                                    <UserX className="w-4 h-4 mr-2" />
                                    Désactiver
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-4 h-4 mr-2" />
                                    Activer
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                setSelectedProfile(profile);
                                setAvatarDialogOpen(true);
                              }}>
                                <Camera className="w-4 h-4 mr-2" />
                                Changer photo
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  <UserCog className="w-4 h-4 mr-2" />
                                  Changer rôle
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem onClick={() => handleChangeRole(profile, 'super_admin')}>
                                    <Crown className="w-4 h-4 mr-2 text-red-500" />
                                    Super Admin
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChangeRole(profile, 'admin')}>
                                    <Shield className="w-4 h-4 mr-2 text-purple-500" />
                                    Administrateur
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChangeRole(profile, 'editor')}>
                                    <Edit className="w-4 h-4 mr-2 text-blue-500" />
                                    Éditeur
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChangeRole(profile, 'contributor')}>
                                    <Award className="w-4 h-4 mr-2 text-green-500" />
                                    Contributeur
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChangeRole(profile, 'user')}>
                                    <UserCheck className="w-4 h-4 mr-2 text-gray-500" />
                                    Membre
                                  </DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedProfile(profile);
                                  setDeleteDialogOpen(true);
                                }}
                                className="text-red-600"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 p-4 bg-white border border-gray-100 shadow-sm sm:flex-row rounded-2xl">
          <p className="text-sm text-gray-500">
            Affichage de {(pagination.page - 1) * pagination.limit + 1} à {Math.min(pagination.page * pagination.limit, pagination.total)} sur {pagination.total} membres
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page <= 1}
              className="border-gray-200"
            >
              Précédent
            </Button>
            <span className="flex items-center px-4 text-sm text-gray-600">
              Page {pagination.page} sur {pagination.pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page >= pagination.pages}
              className="border-gray-200"
            >
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}