import mongoose from "mongoose"
import mdluser from "./schemat/db.js"

async function changeAdmin() {
    try {
        await mongoose.connect("mongodb://localhost:27017/user");
        
        const newEmail = "aserkalenga82@gmail.com";
        const newPassword = "aserkalenga1";
        
        console.log("╔════════════════════════════════════════╗");
        console.log("║   MODIFIER LE COMPTE ADMINISTRATEUR    ║");
        console.log("╚════════════════════════════════════════╝\n");
        
        // Supprimer l'ancien admin
        await mdluser.deleteMany({role: 'admin'});
        console.log("🗑️  Ancien compte supprimé...");
        
        // Créer le nouvel admin
        const admin = new mdluser({
            prenom: "Admin",
            nom: "UR-BRIGHT",
            gmail: newEmail,
            role: "admin"
        });
        
        await admin.setPassword(newPassword);
        await admin.save();
        
        console.log("✅ Compte admin créé avec succès !\n");
        console.log("📧 Nouvel Email   : " + newEmail);
        console.log("🔑 Mot de passe   : " + newPassword);
        console.log("\n💡 Connectez-vous sur http://localhost:3000/admin");
        
        process.exit(0);
        
    } catch(err) {
        console.error("❌ Erreur:", err.message);
        process.exit(1);
    }
}

changeAdmin();
