import mongoose from "mongoose"
import mdluser from "./schemat/db.js"

async function verifyAdmin() {
    try {
        await mongoose.connect("mongodb://localhost:27017/user");
        
        const email = "aserkalenga82@gmail.com";
        
        // Chercher l'admin
        const admin = await mdluser.findOne({gmail: email, role: 'admin'});
        
        if(!admin) {
            console.log("❌ Aucun compte admin trouvé avec cet email !");
            process.exit(1);
        }
        
        console.log("✅ Compte admin trouvé !");
        console.log("📧 Email :", admin.gmail);
        console.log("🔐 Rôle :", admin.role);
        
        // Tester le mot de passe
        const password = "aserkalenga1";
        const isValid = await admin.authenticate(password);
        
        if(isValid) {
            console.log("\n✅ MOT DE PASSE CORRECT !");
            console.log("\n🎉 Les identifiants fonctionnent parfaitement !");
            console.log("   Email : aserkalenga82@gmail.com");
            console.log("   Mot de passe : aserkalenga1");
        } else {
            console.log("\n❌ MOT DE PASSE INCORRECT !");
        }
        
        process.exit(0);
        
    } catch(err) {
        console.error("❌ Erreur:", err.message);
        process.exit(1);
    }
}

verifyAdmin();
