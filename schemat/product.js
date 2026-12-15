import mongoose from "mongoose"

const productSchema = mongoose.Schema({
    nom: String,
    description: String,
    prix: Number,
    image: String,
    dateAjout: {
        type: Date,
        default: Date.now
    }
})

const mdlproduct = mongoose.model("mdlproduct", productSchema)
export default mdlproduct
