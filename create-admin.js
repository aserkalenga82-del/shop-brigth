import mongoose from "mongoose"
import mdluser from "./schemat/db.js"

// Connexion à MongoDB
await mongoose.connect("mongodb://localhost:27017/user");

// Données du compte admin
const adminData = {
    prenom: "Admin",
    nom: "UR-BRIGHT",
    gmail: "admin@urbright.com",
    role: "admin"
};

try {
    // Créer l'utilisateur admin avec le mot de passe
    const admin = new mdluser(adminData);
    
    // Utiliser la méthode setPassword de passport-local-mongoose
    await admin.setPassword("Admin123@");
    await admin.save();
    
    console.log("✅ Compte admin créé avec succès !");
    console.log("📧 Email:", adminData.gmail);
    console.log("🔑 Mot de passe: Admin123@");
    console.log("\n💡 Connectez-vous sur http://localhost:3000/admin");
    
    process.exit(0);
} catch(err) {
    console.error("❌ Erreur:", err.message);
    process.exit(1);
}
