const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Submission = require('../models/Submission');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = [
        'application/pdf',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and PPT/PPTX files are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 20 * 1024 * 1024 } });

// POST /api/submission/create — student only
router.post('/create', auth, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'A PDF or PPT file is required' });
    }

    const { title, description, figmaLink } = req.body;

    if (!title || !figmaLink) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: 'Title and Figma link are required' });
    }

    try {
        const submission = new Submission({
            title,
            description: description || '',
            figmaLink,
            filePath: req.file.path,
            fileName: req.file.originalname,
            submittedBy: req.user.id,
        });
        await submission.save();
        res.status(201).json({ message: 'Submission created successfully', submission });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/submission/my — student's own submissions only
router.get('/my', auth, async (req, res) => {
    try {
        const submissions = await Submission.find({ submittedBy: req.user.id }).sort({ createdAt: -1 });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE /api/submission/student/:id — student can delete only their own Pending submissions
router.delete('/student/:id', auth, async (req, res) => {
    try {
        const submission = await Submission.findById(req.params.id);
        if (!submission) return res.status(404).json({ message: 'Submission not found' });

        if (submission.submittedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'You can only delete your own submissions' });
        }

        if (submission.status === 'Reviewed') {
            return res.status(403).json({ message: 'Reviewed submissions cannot be deleted' });
        }

        if (fs.existsSync(submission.filePath)) fs.unlinkSync(submission.filePath);
        await Submission.findByIdAndDelete(req.params.id);
        res.json({ message: 'Submission deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/submission/all — admin only
router.get('/all', auth, admin, async (req, res) => {
    try {
        const submissions = await Submission.find()
            .populate('submittedBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/submission/status/:id — admin only
router.put('/status/:id', auth, admin, async (req, res) => {
    const { status } = req.body;
    if (!['Pending', 'Reviewed'].includes(status)) {
        return res.status(400).json({ message: 'Status must be Pending or Reviewed' });
    }
    try {
        const submission = await Submission.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!submission) return res.status(404).json({ message: 'Submission not found' });
        res.json({ message: 'Status updated', submission });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE /api/submission/:id — admin only
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        const submission = await Submission.findById(req.params.id);
        if (!submission) return res.status(404).json({ message: 'Submission not found' });

        if (fs.existsSync(submission.filePath)) fs.unlinkSync(submission.filePath);
        await Submission.findByIdAndDelete(req.params.id);
        res.json({ message: 'Submission deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

router.use((err, req, res, next) => {
    if (err.message) return res.status(400).json({ message: err.message });
    next(err);
});

module.exports = router;
