const mongoose = require('mongoose');
const { Schema } = mongoose;

const notesSchema = new Schema({
     user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "user"
     },
   title : {
        type : String, 
        required : true 
   },
    description : {
        type : String, 
        required : true,
   },
    tag : {
        type : String,
        default : "General"
   },
   shareToken : {
        type : String,
        unique: true,
   },
    date : {
        type : Date, 
        default : Date.now
   },
   isPinned : {
    type : Boolean,
}
});

module.exports = mongoose.model("Notes", notesSchema)