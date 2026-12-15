import express from "express"
import path from "path"
import mongoose from "mongoose"
import nodemailer from "nodemailer"
import fs from "fs"

const app = express();
app.disable('x-powered-by');
const __dirname= import.meta.dirname;

// Configuration EJS
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(express.static(path.join(__dirname, '..')))

mongoose.connect("mongodb://localhost:27017/user")

import mdluser from "./schemat/db.js"
import mdlproduct from "./schemat/product.js"

// Lire le fichier .env
const envFile = fs.readFileSync('.env', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if(key && value) env[key.trim()] = value.trim();
});

// Configuration email (Gmail)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
       user: env.EMAIL_USER,
       pass: env.EMAIL_PASSWORD
   }
})

app.get('/', (req,res)=>{
    res.sendFile(path.join(__dirname, '..', 'index.html'))
})

app.get('/admin', (req,res)=>{
    res.render('admin')
})

app.get('/services', async(req,res)=>{
    try{
        const services = await mdlproduct.find({})
        res.render('service', {services: services})
    }catch(err){
        res.render('service', {services: []})
        console.log(err)
    }
})

app.post("/contact", async(req,res)=>{
    try{
        const user = await mdluser.register(
            new mdluser({
                prenom:req.body.prenom,
                nom:req.body.nom,
                gmail:req.body.gmail
            }),
            req.body.mot_de_passe
        )

        res.json(user)
        console.log("enregistrer")

    }catch(err){
        res.json("l'enregistrement a echouer")
        console.log(err)
    }

})

// Route login utilisateur
app.post("/login", async(req,res)=>{
    try{
        const user = await mdluser.findOne({gmail: req.body.gmail})
        
        if(!user){
            return res.json({success: false, message: "Utilisateur non trouvé"})
        }
        
        const isValid = await user.authenticate(req.body.mot_de_passe)
        if(!isValid){
            return res.json({success: false, message: "Mot de passe incorrect"})
        }
        
        // Marquer comme connecté
        user.connecte = true
        await user.save()
        
        res.json({success: true, message: "Connexion réussie", user: user.gmail})
        console.log("Utilisateur connecté:", user.gmail)
        
    }catch(err){
        res.json({success: false, message: "Erreur connexion"})
        console.log(err)
    }
})

// Route logout
app.post("/logout", async(req,res)=>{
    try{
        const user = await mdluser.findOne({gmail: req.body.gmail})
        if(user){
            user.connecte = false
            await user.save()
        }
        res.json({success: true, message: "Déconnexion réussie"})
        console.log("Utilisateur déconnecté:", req.body.gmail)
    }catch(err){
        res.json({success: false, message: "Erreur déconnexion"})
    }
})

// Route login admin
app.post("/admin/login", async(req,res)=>{
    try{
        const admin = await mdluser.findOne({gmail: req.body.gmail, role: 'admin'})
        
        if(!admin){
            return res.json({success: false, message: "Admin non trouvé"})
        }
        
        const isValid = await admin.authenticate(req.body.mot_de_passe)
        if(!isValid){
            return res.json({success: false, message: "Mot de passe incorrect"})
        }
        
        admin.connecte = true
        await admin.save()
        
        res.json({success: true, message: "Connexion admin réussie", admin: admin.gmail})
        console.log("Admin connecté:", admin.gmail)
        
    }catch(err){
        res.json({success: false, message: "Erreur connexion"})
        console.log(err)
    }
})

// Route ajouter un produit (Admin seulement)
app.post("/admin/add-product", async(req,res)=>{
    try{
        // Vérifier que c'est un admin
        const admin = await mdluser.findOne({gmail: req.body.adminEmail, role: 'admin'})
        
        if(!admin){
            return res.json({success: false, message: "Accès refusé - Admin uniquement"})
        }
        
        // Créer le produit
        const newProduct = new mdlproduct({
            nom: req.body.nom,
            description: req.body.description,
            prix: req.body.prix,
            image: req.body.image
        })
        
        await newProduct.save()
        
        res.json({success: true, message: "Produit ajouté avec succès", product: newProduct})
        console.log("Nouveau produit ajouté:", newProduct.nom)
        
    }catch(err){
        res.json({success: false, message: "Erreur ajout produit"})
        console.log(err)
    }
})

// Route envoyer email de nouveauté (Admin seulement)
app.post("/admin/send-news", async(req,res)=>{
    try{
        // Vérifier que c'est un admin
        const admin = await mdluser.findOne({gmail: req.body.adminEmail, role: 'admin'})
        
        if(!admin){
            return res.json({success: false, message: "Accès refusé - Admin uniquement"})
        }
        
        // Récupérer les utilisateurs connectés
        const usersConnectes = await mdluser.find({connecte: true, role: 'user'})
        const destinataires = usersConnectes.map(u => u.gmail)
        
        if(destinataires.length === 0){
            return res.json({success: false, message: "Aucun utilisateur connecté"})
        }
        
        // Envoyer l'email
        const mailOptions = {
            from: env.EMAIL_USER,
            to: destinataires.join(','),
            subject: req.body.sujet,
            html: `<p>${req.body.message}</p>`
        }
        
        await transporter.sendMail(mailOptions)
        
        res.json({success: true, message: `Email envoyé à ${destinataires.length} utilisateurs connectés`})
        console.log(`Email de nouveauté envoyé à ${destinataires.length} personnes`)
        
    }catch(err){
        res.json({success: false, message: "Erreur envoi email"})
        console.log(err)
    }
})

// Route voir tous les produits
app.get("/products", async(req,res)=>{
    try{
        const products = await mdlproduct.find({})
        res.json(products)
        console.log("Produits récupérés")
    }catch(err){
        res.json({success: false, message: "Erreur récupération produits"})
        console.log(err)
    }
})

app.delete("/", async(req,res)=>{
    try{
        const suprime = await mdluser.deleteMany()
        res.send("tout est suprimer")
    }catch(err){
        res.send("la supression a echouer")
        console.log("tout es suprimer")
    }
})

app.get("/rech",async (req,res)=>{
    try{
        const rech = await mdluser.find({})

        if (rech.length==0){
            res.json("base de donner vide")
            console.log("base de donner vide")
        }else{
            
            res.json(rech)
            console.log("tout est present")
        }
        
       
    }catch(err){
        res.json("la recherche n'as pas marcher")
        console.log(err)
    }
})

const port= 3000
app.listen(port, ()=>{
    console.log(`le port ${port} écoute déja`)
})