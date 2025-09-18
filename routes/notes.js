const express = require('express');
const router = express.Router();
const fetchUser = require('../middleware/fetchUser');
const { body, validationResult } = require('express-validator');
const Notes = require('../models/Notes');
const crypto = require("crypto");
const FRONTEND_URL = 'https://manisha.loca.lt'


// Get all the notes of the Logged in User 
router.get('/fetchAllNotes', fetchUser, async (req, res) => {
   try {

      const notes = await Notes.find({ user: req.user.id })
      res.json(notes)

   } catch (error) {
      console.error(error.message);
      res.status(400).json({ msg: "Server Error" })
   }
})

// Create a note using POST , Login Required  
router.post('/addNote',
   [
      body("title", "Title must be at least 3 characters long").isLength({ min: 3 }),
      body("description", "Description must be at least 5 characters long").isLength({ min: 5 })
   ],
   fetchUser,
   async (req, res) => {
      const { title, description, tag } = req.body;

      // check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
         return res.status(400).json({ errors: errors.array() });
      }

      const note = new Notes({ title, description, tag, user: req.user.id })
      const noteTobesaved = await note.save()

      res.json(noteTobesaved)

   })

// Update a note using POST , Login Required  
router.put('/updateNote/:id',

   fetchUser,
   async (req, res) => {
      const { title, description, tag } = req.body;

      const noteToBeUpdated = {}

      if (title) noteToBeUpdated.title = title;
      if (description) noteToBeUpdated.description = description;
      if (tag) noteToBeUpdated.tag = tag;

      //   find the note to be updated and then update it
      var note = await Notes.findById(req.params.id);

      // Ensure the logged-in user owns this note
      if (note.user.toString() !== req.user.id) {
         return res.status(401).json({ msg: "Not authorized" });
      }

      note = await Notes.findByIdAndUpdate(req.params.id, { $set: noteToBeUpdated }, { new: true })
      res.json(note)

   })

// delete a note using PUT , Login Required  
router.delete('/deleteNote/:id',

   fetchUser,
   async (req, res) => {

      //   find the note to be deleted and then update it
      var note = await Notes.findById(req.params.id);

      if (!note) {
         return res.status(404).json({ msg: "Note not found" });
      }

      // Ensure the logged-in user owns this note
      if (note.user.toString() !== req.user.id) {
         return res.status(401).json({ msg: "Not authorized" });
      }

      note = await Notes.findByIdAndDelete(req.params.id)
      res.json({ msg: "Note deleted successfully", note });

   })

   // Generate a shareable link for each note this has to be unique ofcourse

router.post('/shared/:id', async (req, res) => {
   try {

      const note = await Notes.findById(req.params.id);
      if (!note) return res.status(400).send('Note not found');

      // if note is fetched create a token
      const token = crypto.randomBytes(16).toString('hex')
      note.shareToken = token;
      await note.save();
      const shareLink = `${FRONTEND_URL}/shared/${token}`
      res.json({ shareLink })
   } catch (err) {
      res.status(500).send("Server error");
   }
})

// create an api to fetch this shared link in the frontend when the user clicks the shared btn 

router.get('/shared/:token', async (req, res) =>
{
   try {
      const note = await Notes.findOne({ shareToken: req.params.token })
       if (!note) return res.status(404).send("Note not found");
       res.json(note)
   } catch (err) {
    res.status(500).send("Server error");
  }
})


// Pin/Unpin a note using PUT
// Login Required
router.put('/pinTheNote/:id', fetchUser, async (req, res) => {
  try {
    // Find the note
    let note = await Notes.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ msg: "Note not found" });
    }

    // Ensure the logged-in user owns this note
    if (note.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // Toggle isPinned
    note.isPinned = !note.isPinned;
    await note.save();

    res.json(note);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});




module.exports = router;