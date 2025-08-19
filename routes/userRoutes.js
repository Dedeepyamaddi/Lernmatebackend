import express from "express";
import bcrypt from 'bcryptjs';
import { createUser, getUsers } from "../controllers/userController.js";
import User from '../models/User.js';
const router = express.Router();

router.post("/", createUser);
router.get("/", getUsers);
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', email, password);
  const user = await User.findOne({ email });
  console.log('User found:', user);
  if (!user) {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  
  // Check if password is hashed (starts with $2a$ or $2b$) or plain text
  let isMatch = false;
  console.log('Stored password hash:', user.password);
  console.log('Password starts with $2a$:', user.password.startsWith('$2a$'));
  console.log('Password starts with $2b$:', user.password.startsWith('$2b$'));
  
  if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
    // Password is hashed, use bcrypt compare
    console.log('Using bcrypt compare');
    isMatch = await bcrypt.compare(password, user.password);
    console.log('Bcrypt compare result:', isMatch);
  } else {
    // Password is plain text, compare directly
    console.log('Using direct comparison');
    isMatch = password === user.password;
    console.log('Direct compare result:', isMatch);
  }
  
  console.log('Final password match:', isMatch);
  if (!isMatch) {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  const { password: pwd, ...userData } = user.toObject();
  res.json(userData);
});

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword, role });
  await user.save();
  res.json({ message: "User registered" });
});

export default router;
