import mongoose from "mongoose"
import plm from "passport-local-mongoose";


const userSchema = mongoose.Schema({
    prenom:String,
    nom:String,
    gmail:String,
    role:{
        type:String,
        enum:['user', 'admin'],
        default:'user'
    },
    connecte:{
        type:Boolean,
        default:false
    }
})
userSchema.plugin(plm.default,{usernameField:"gmail"})
const mdluser= mongoose.model("mdluser", userSchema)

export default mdluser;