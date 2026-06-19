const Visitor = require('../models/Visitor');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(process.cwd(), 'uploads', 'visitors');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`);
  }
});

const upload = multer({ storage });

async function createVisitor(req, res, next) {
  try {
    const visitor = await Visitor.create({
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      company: req.body.company,
      purpose: req.body.purpose,
      idNumber: req.body.idNumber,
      photoUrl: req.file ? `/uploads/visitors/${req.file.filename}` : req.body.photoUrl || '',
      createdBy: req.user?._id
    });

    res.status(201).json({ visitor });
  } catch (error) {
    next(error);
  }
}

async function listVisitors(req, res, next) {
  try {
    const { search = '' } = req.query;
    const filter = search
      ? {
          $or: [
            { fullName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
            { company: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    const visitors = await Visitor.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ visitors });
  } catch (error) {
    next(error);
  }
}

async function getVisitor(req, res, next) {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) return res.status(404).json({ message: 'Visitor not found' });
    res.json({ visitor });
  } catch (error) {
    next(error);
  }
}

module.exports = { upload, createVisitor, listVisitors, getVisitor };
