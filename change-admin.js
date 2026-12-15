import mongoose from "mongoose"
import mdluser from "./schemat/db.js"
import readline from "readline"

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise(resolve => rl.question(prompt, resolve));
}

async function changeAdmin() {
    try {
        await mongoose.connect("mongodb://localhost:27017/user");
        
        console.log("╔════════════════════════════════════════╗");
        console.log("║   MODIFIER LE COMPTE ADMINISTRATEUR    ║");
        console.log("╚════════════════════════════════════════╝\n");
        
        const newEmail = await question("📧 Nouveau Email : ");
        const newPassword = await question("🔑 Nouveau Mot de passe : ");
        const confirmPassword = await question("🔑 Confirmer le mot de passe : ");
        
        if(newPassword !== confirmPassword) {
            console.error("❌ Les mots de passe ne correspondent pas !");
            process.exit(1);
        }
        
        // Supprimer l'ancien admin
        await mdluser.deleteMany({role: 'admin'});
        
        // Créer le nouvel admin
        const admin = new mdluser({
            prenom: "Admin",
            nom: "UR-BRIGHT",
            gmail: newEmail,
            role: "admin"
        });
        
        await admin.setPassword(newPassword);
        await admin.save();
        
        console.log("\n✅ Compte admin modifié avec succès !\n");
        console.log("📧 Nouvel Email   :", newEmail);
        console.log("🔑 Mot de passe   :", newPassword);
        console.log("\n💡 Connectez-vous sur http://localhost:3000/admin");
        
        rl.close();
        process.exit(0);
        
    } catch(err) {
        console.error("❌ Erreur:", err.message);
        rl.close();
        process.exit(1);
    }
}

changeAdmin();
