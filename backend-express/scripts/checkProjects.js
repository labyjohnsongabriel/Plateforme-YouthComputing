// Créez un script temporaire pour vérifier les projets
// backend-express/src/scripts/checkProjects.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Project } from '../models/index.js';

dotenv.config();

const checkProjects = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        // Trouver tous les projets
        const projects = await Project.find({});
        console.log('=== TOUS LES PROJETS ===');
        console.log(`Nombre total: ${projects.length}`);
        
        projects.forEach(p => {
            console.log(`- Titre: ${p.title}`);
            console.log(`  Slug: ${p.slug}`);
            console.log(`  Publié: ${p.isPublished}`);
            console.log(`  Catégorie: ${p.category}`);
            console.log('---');
        });
        
        // Trouver les projets publiés
        const publishedProjects = await Project.find({ isPublished: true });
        console.log(`\nProjets publiés: ${publishedProjects.length}`);
        
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

checkProjects();