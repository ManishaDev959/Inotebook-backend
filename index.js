const connectToMongo = require ('./db')
const express = require('express')
const cors = require("cors");


connectToMongo()

const app = express()
const port = 5000

// // ✅ enable CORS for frontend
// app.use(cors({
//   origin: 'https://inotebook-pylewz3nl-manishas-projects-0e961840.vercel.app/' ,// your React app URL
//   credentials: true,
// }));

app.use(cors({
  origin: 'https://inotebook-pylewz3nl-manishas-projects-0e961840.vercel.app', // no trailing slash
  credentials: true,
}));



// Middleware to parse JSON bodies
app.use(express.json())
// app.get('/', (req, res) => {
//   res.send('Hello World!')
// })

// Available routes --------

app.use('/api/auth' ,require('./routes/auth'))
app.use('/api/notes' ,require('./routes/notes'))

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

