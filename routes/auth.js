const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator'); // ✅ import
const bcrypt = require("bcrypt"); // CommonJS
const jwt = require("jsonwebtoken");

const User = require('../models/User');
const fetchUser = require('../middleware/fetchUser');

// Create a User using POST , Doesnt require authentication 
router.post('/createUser', [
   body('name', 'Name must be atleast 3 characters long').isLength({ min: 3 }),
   body('email', 'Please enter a valid email').isEmail(),
   body('password', 'Password must be at least 5 characters').isLength({ min: 5 })
],
   async (req, res) => {
      const JWT_SECRET = 'msnaggenhfeh';
      const { name, email, password } = req.body;


      // check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
         return res.status(400).json({ errors: errors.array() });
      }

      let user = await User.findOne({ email })
      if (user) {
         return res.status(400).json({ msg: "User already exists" })
      }

      const salt = await bcrypt.genSalt(10);
      const secPassword = await bcrypt.hash(req.body.password, salt);

      user = new User({ name, email, password: secPassword })
      await user.save()


      // payload for token
      const payload = {
         user: { id: user.id }
      };

      // sign token
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
      console.log(token)

      res.status(201).json({ message: "User created successfully", token })


      // res.status(201).json({ message: '✅ User created successfully', user : {
      //    name : user.name , email : user.email
      // } });

      // this will not return the whole user object, but sending user details to the user also doesnt make sense,, so we will send JWT auth token 
   })



// Login a User 
router.post('/loginUser',
   async (req, res) => {
      const JWT_SECRET = 'msnaggenhfeh';
      const { email, password } = req.body;

      let user = await User.findOne({ email })
      if (!user) {
         return res.status(400).json({ msg: "Invalid credentials" })
      }

      //  if user exists compare the password 

      const comparePassword = await bcrypt.compare(password, user.password)

      if (!comparePassword)
         return res.status(400).json({ msg: "Invalid Credentials" })

      //   after comparison of the passwords again payload and signature procedure will be performed 

      // payload for token
      const payload = {
         user: { id: user.id }
      };

      // sign token
      const token = jwt.sign(payload, JWT_SECRET)
      console.log(token)

      res.status(201).json({ message: "Login Successful", token })
   })


// Get details of the Logged In User 
router.post('/getUser', fetchUser, async (req, res) => {
   try {
      const userId = req.user.id;
      const user = await User.findById(userId).select("-password"); // exclude password
      res.json(user);
   } catch (err) {
      console.error(err.message);
      res.status(500).send("Server error");
   }
})


module.exports = router;