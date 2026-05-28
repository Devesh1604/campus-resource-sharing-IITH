const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const http = require('http');
const socketIo = require('socket.io');
const multer = require('multer');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Email Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: to,
      subject: subject,
      html: html
    };
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

const sendWelcomeEmail = async (name, email) => {
  const subject = 'Welcome to Campus Resource Sharing Platform! 🎓';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
      <div style="background-color: #4CAF50; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">Welcome to Campus Resource Sharing!</h1>
      </div>
      <div style="background-color: white; padding: 20px; border-radius: 0 0 10px 10px;">
        <h2>Hello ${name}! 👋</h2>
        <p>Thank you for joining our platform. You're now part of a community that believes in sharing resources.</p>
        <h3>What you can do:</h3>
        <ul>
          <li>📚 Share your books, notes, and equipment</li>
          <li>🔍 Find resources shared by others</li>
          <li>💬 Chat with other users</li>
          <li>⭐ Rate and review resources</li>
        </ul>
        <p>Start exploring and sharing today!</p>
      </div>
    </div>
  `;
  return await sendEmail(email, subject, html);
};

const sendBorrowNotification = async (ownerEmail, ownerName, borrowerName, resourceTitle, returnDate) => {
  const subject = `📚 Your resource "${resourceTitle}" has been borrowed!`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
      <div style="background-color: #FF9800; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">Resource Borrowed!</h1>
      </div>
      <div style="background-color: white; padding: 20px; border-radius: 0 0 10px 10px;">
        <h2>Hello ${ownerName},</h2>
        <p>Your resource <strong>"${resourceTitle}"</strong> has been borrowed by <strong>${borrowerName}</strong>.</p>
        <p><strong>Return Date:</strong> ${new Date(returnDate).toLocaleDateString()}</p>
        <p>Please make sure to coordinate with the borrower for the return.</p>
      </div>
    </div>
  `;
  return await sendEmail(ownerEmail, subject, html);
};

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/campusDB')
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error.message);
  });

// ========== IMAGE UPLOAD CONFIGURATION ==========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images are allowed'));
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    res.json({ imageUrl: imageUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== FILE UPLOAD FOR DIGITAL RESOURCES (NO SIZE LIMIT) ==========
const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/files/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const fileFilter2 = (req, file, cb) => {
  const allowedTypes = /pdf|ppt|pptx|doc|docx|txt|jpg|jpeg|png|gif|mp4|zip|rar|7z|xls|xlsx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only documents, images, and videos are allowed'));
  }
};

const uploadFile = multer({ 
  storage: fileStorage,
  fileFilter: fileFilter2
});

app.post('/api/upload-file', uploadFile.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const fileUrl = `http://localhost:5000/uploads/files/${req.file.filename}`;
    res.json({ 
      fileUrl: fileUrl, 
      fileName: req.file.originalname,
      fileType: req.file.mimetype
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== TEST ROUTE ==========
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Campus Resource Sharing Platform' });
});

// ========== USER ROUTES ==========

app.get('/api/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find({}, { password: 0 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const User = require('./models/User');
    const { name, email, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      isAdmin: email === 'devesh@gmail.com'
    });
    
    await newUser.save();
    await sendWelcomeEmail(name, email);
    
    res.status(201).json({ message: 'User registered successfully!', user: { name, email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const User = require('./models/User');
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    res.json({ 
      message: 'Login successful!', 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email,
        isAdmin: user.isAdmin || false
      } 
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== RESOURCE ROUTES ==========

app.get('/api/resources', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resources = await Resource.find({ availability: true })
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/resources/all', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resources = await Resource.find()
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/resources/:id', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json(resource);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/resources', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const { title, description, category, type, ownerId, ownerName, imageUrl, fileUrl, fileName, fileType, expectedReturnDate } = req.body;
    
    const newResource = new Resource({
      title,
      description,
      category,
      type,
      owner: ownerId,
      ownerName,
      imageUrl: imageUrl || null,
      fileUrl: type === 'Digital' ? fileUrl : null,
      fileName: type === 'Digital' ? fileName : null,
      fileType: type === 'Digital' ? fileType : null,
      expectedReturnDate: type === 'Physical' ? expectedReturnDate : null
    });
    
    await newResource.save();
    res.status(201).json({ message: 'Resource created successfully!', resource: newResource });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/resources/borrow/:id', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const User = require('./models/User');
    const { userId, userName, expectedReturnDate } = req.body;
    
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    
    if (!resource.availability) {
      return res.status(400).json({ error: 'Resource is already borrowed' });
    }
    
    // For Digital resources - just download, no borrowing
    if (resource.type === 'Digital') {
      resource.downloadCount = (resource.downloadCount || 0) + 1;
      await resource.save();
      return res.json({ 
        message: 'Resource ready for download!', 
        resource,
        isDigital: true,
        fileUrl: resource.fileUrl,
        fileName: resource.fileName
      });
    }
    
    // For Physical resources
    resource.availability = false;
    resource.borrowedBy = userId;
    resource.borrowedDate = new Date();
    resource.expectedReturnDate = expectedReturnDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    
    await resource.save();
    
    const owner = await User.findById(resource.owner);
    if (owner && owner.email) {
      await sendBorrowNotification(owner.email, owner.name, userName, resource.title, resource.expectedReturnDate);
    }
    
    res.json({ message: 'Resource borrowed successfully!', resource });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/resources/return/:id', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    
    resource.availability = true;
    resource.borrowedBy = null;
    resource.borrowedDate = null;
    resource.expectedReturnDate = null;
    resource.actualReturnDate = new Date();
    
    await resource.save();
    res.json({ message: 'Resource returned successfully!', resource });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/resources/:id', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ message: 'Resource deleted successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/resources/search/:query', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const query = req.params.query;
    const resources = await Resource.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ],
      availability: true
    });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== REVIEW ROUTES ==========

app.post('/api/resources/:id/reviews', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const { rating, comment, userId, userName } = req.body;
    
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    
    const alreadyReviewed = resource.reviews.find(
      review => review.user && review.user.toString() === userId
    );
    
    if (alreadyReviewed) {
      return res.status(400).json({ error: 'You have already reviewed this resource' });
    }
    
    const newReview = {
      user: userId,
      userName: userName,
      rating: Number(rating),
      comment: comment,
      date: new Date()
    };
    
    resource.reviews.push(newReview);
    
    const totalRating = resource.reviews.reduce((sum, review) => sum + review.rating, 0);
    resource.averageRating = totalRating / resource.reviews.length;
    resource.totalReviews = resource.reviews.length;
    
    await resource.save();
    
    res.status(201).json({ 
      message: 'Review added successfully!', 
      review: newReview,
      averageRating: resource.averageRating,
      totalReviews: resource.totalReviews
    });
  } catch (error) {
    console.error('Review error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/resources/:id/reviews', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({
      reviews: resource.reviews,
      averageRating: resource.averageRating,
      totalReviews: resource.totalReviews
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== LEADERBOARD ROUTES ==========

app.get('/api/leaderboard/contributors', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const User = require('./models/User');
    
    const topContributors = await Resource.aggregate([
      {
        $group: {
          _id: '$owner',
          ownerName: { $first: '$ownerName' },
          resourceCount: { $sum: 1 }
        }
      },
      { $sort: { resourceCount: -1 } },
      { $limit: 10 }
    ]);
    
    const users = await User.find({});
    const userMap = new Map(users.map(u => [u._id.toString(), u.email]));
    
    const result = topContributors.map(contributor => ({
      userId: contributor._id,
      name: contributor.ownerName,
      email: userMap.get(contributor._id.toString()) || '',
      resourcesShared: contributor.resourceCount
    }));
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/leaderboard/most-borrowed', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resources = await Resource.find({});
    
    const borrowedCount = {};
    resources.forEach(resource => {
      if (resource.borrowedDate || resource.expectedReturnDate) {
        borrowedCount[resource._id] = (borrowedCount[resource._id] || 0) + 1;
      }
    });
    
    const mostBorrowed = resources
      .map(resource => ({
        id: resource._id,
        title: resource.title,
        category: resource.category,
        borrowCount: borrowedCount[resource._id] || 0,
        ownerName: resource.ownerName
      }))
      .sort((a, b) => b.borrowCount - a.borrowCount)
      .slice(0, 10);
    
    res.json(mostBorrowed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/leaderboard/top-rated', async (req, res) => {
  try {
    const Resource = require('./models/Resource');
    const resources = await Resource.find({ averageRating: { $gt: 0 } })
      .sort({ averageRating: -1 })
      .limit(10);
    
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== ADMIN ROUTES ==========

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const User = require('./models/User');
    const Resource = require('./models/Resource');
    
    await Resource.deleteMany({ owner: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'User and their resources deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/make-admin/:id', async (req, res) => {
  try {
    const User = require('./models/User');
    await User.findByIdAndUpdate(req.params.id, { isAdmin: true });
    res.json({ message: 'User promoted to admin' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== SOCKET.IO FOR CHAT ==========

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('🟢 New user connected:', socket.id);
  
  socket.on('user-joined', (userId) => {
    connectedUsers.set(userId, socket.id);
    console.log(`📌 User ${userId} joined. Total online: ${connectedUsers.size}`);
    io.emit('online-users', Array.from(connectedUsers.keys()));
  });
  
  socket.on('send-message', (data) => {
    const { to, from, fromName, message } = data;
    console.log(`💬 Message from ${fromName} (${from}) to ${to}: "${message}"`);
    
    const recipientSocketId = connectedUsers.get(to);
    if (recipientSocketId) {
      console.log(`✅ Sending message to socket: ${recipientSocketId}`);
      io.to(recipientSocketId).emit('new-message', {
        from,
        fromName,
        message,
        timestamp: new Date()
      });
      socket.emit('message-sent', { success: true, to });
    } else {
      console.log(`❌ User ${to} is not online`);
      socket.emit('message-error', { error: 'User is offline' });
    }
  });
  
  // Typing indicator
  socket.on('typing', (data) => {
    const { to, from, fromName } = data;
    const recipientSocketId = connectedUsers.get(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('user-typing', { from, fromName });
    }
  });
  
  socket.on('disconnect', () => {
    let disconnectedUserId = null;
    for (let [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        disconnectedUserId = userId;
        connectedUsers.delete(userId);
        break;
      }
    }
    if (disconnectedUserId) {
      console.log(`🔴 User ${disconnectedUserId} disconnected. Total online: ${connectedUsers.size}`);
      io.emit('online-users', Array.from(connectedUsers.keys()));
    }
  });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});