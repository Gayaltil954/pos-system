const User = require("../../Model/user/UserModel");

// POST: Register a user (Admin or Cashier)
const registerUser = async (req, res) => {
  try {
    const { role, username, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const newUser = new User({ role, username, password }); // (later: hash password)
    await newUser.save();

    res.status(201).json({ message: "User registered successfully", user: newUser });
  } catch (error) {
    res.status(500).json({ message: "Error registering user", error });
  }
};

// POST: Login
const loginUser = async (req, res) => {
  try {
    const { role, username, password } = req.body;

    const user = await User.findOne({ username, role });
    if (!user) {
      return res.status(404).json({ message: "User not found or role mismatch" });
    }

    // For now plain password check (later: bcrypt compare)
    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.status(200).json({
      message: "Login successful",
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error });
  }
};

module.exports = {
  registerUser,
  loginUser
};
