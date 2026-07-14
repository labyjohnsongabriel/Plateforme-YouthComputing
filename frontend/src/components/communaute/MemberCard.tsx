// src/components/communaute/MemberCard.tsx
'use client';

import Link from 'next/link';
import { MapPin, Star, Github, Linkedin, Twitter, Mail, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { TeamMember } from '@/types/team.types';

interface MemberCardProps {
    member: TeamMember;
}

export function MemberCard({ member }: MemberCardProps) {
    const getInitials = () => {
        return `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase();
    };

    const formatMemberName = () => {
        return `${member.firstName || ''} ${member.lastName || ''}`.trim();
    };

    return (
        <Card className="h-full overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl group">
            <div className="relative h-24 bg-gradient-to-r from-[#010B40] to-[#F13544]">
                {member.isFounder && (
                    <div className="absolute top-3 right-3 z-10">
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 backdrop-blur-sm">
                            <Award className="w-3 h-3 mr-1" />
                            Fondateur
                        </Badge>
                    </div>
                )}
                <div className="absolute -bottom-12 left-6">
                    <Avatar className="w-24 h-24 border-4 border-white dark:border-[#010B40] shadow-lg">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white text-xl">
                            {getInitials()}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>

            <CardContent className="px-6 pt-16 pb-6">
                <div className="flex justify-end mb-2">
                    <div className="flex gap-1">
                        {member.socialLinks?.github && (
                            <Link href={member.socialLinks.github} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                <Github className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                            </Link>
                        )}
                        {member.socialLinks?.linkedin && (
                            <Link href={member.socialLinks.linkedin} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                <Linkedin className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                            </Link>
                        )}
                        {member.socialLinks?.twitter && (
                            <Link href={member.socialLinks.twitter} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                <Twitter className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                            </Link>
                        )}
                        <Link href={`mailto:${member.email}`} className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                            <Mail className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                        </Link>
                    </div>
                </div>

                <h3 className="text-xl font-bold text-[#010B40] dark:text-white mb-1">
                    {formatMemberName()}
                </h3>
                <p className="text-sm text-[#F13544] font-medium mb-2">
                    {member.title || member.role || 'Membre'}
                </p>
                {member.location && (
                    <div className="flex items-center gap-1 mb-3 text-sm text-gray-500">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{member.location}</span>
                    </div>
                )}
                {member.bio && (
                    <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                        {member.bio}
                    </p>
                )}
                {member.skills && member.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {member.skills.slice(0, 3).map((skill, i) => (
                            <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                                {skill}
                            </span>
                        ))}
                        {member.skills.length > 3 && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                                +{member.skills.length - 3}
                            </span>
                        )}
                    </div>
                )}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-[#202988]">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Star className="w-3 h-3 text-[#F13544]" />
                        <span>{member.contributions?.projects || 0} contributions</span>
                    </div>
                    <Link href={`/communaute/membres/${member._id}`}>
                        <Button size="sm" variant="ghost" className="text-[#F13544]">
                            Voir profil
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}