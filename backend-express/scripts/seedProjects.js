// backend-express/src/scripts/seedProjects.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Project } from '../models/index.js';

dotenv.config();

const seedProjects = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        // Supprimer les anciens projets (optionnel)
        // await Project.deleteMany({});
        
        const projects = [
            {
                title: "E-Learning Platform",
                slug: "e-learning-platform",
                description: "Plateforme de formation en ligne pour les jeunes à Madagascar.",
                category: "education",
                technologies: ["React", "Node.js", "MongoDB"],
                status: "en_cours",
                progress: 65,
                location: "Antananarivo",
                year: 2024,
                isPublished: true,
                isFeatured: true,
                views: 0
            },
            {
                title: "Santé Connect",
                slug: "sante-connect",
                description: "Application de télémédecine pour les zones rurales.",
                category: "sante",
                technologies: ["Flutter", "Firebase", "TensorFlow"],
                status: "termine",
                progress: 100,
                location: "National",
                year: 2023,
                isPublished: true,
                isFeatured: false,
                views: 0,
                impact: "+2000 consultations"
            },
            {
                title: "AgriTech Madagascar",
                slug: "agritech-madagascar",
                description: "Solution IoT pour l'agriculture intelligente.",
                category: "agriculture",
                technologies: ["IoT", "React Native", "Python"],
                status: "planifie",
                progress: 0,
                location: "Antananarivo",
                year: 2024,
                isPublished: true,
                isFeatured: false,
                views: 0
            }
        ];
        
        for (const project of projects) {
            const existing = await Project.findOne({ slug: project.slug });
            if (!existing) {
                await Project.create(project);
                console.log(`✅ Created: ${project.title}`);
            } else {
                console.log(`⚠️ Already exists: ${project.title}`);
            }
        }
        
        console.log('✅ Seeding completed!');
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

seedProjects();