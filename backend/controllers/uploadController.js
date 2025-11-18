const upload = require('../middlewares/upload');
const { sendResponse } = require('../utils/response');
const multer = require('multer');

// Single file upload handler
const uploadServiceImage = (req, res, next) => {
  // Use multer middleware
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return sendResponse(res, 400, false, 'File size too large. Maximum size is 5MB.');
        }
        return sendResponse(res, 400, false, err.message);
      }
      return sendResponse(res, 400, false, err.message);
    }

    if (!req.file) {
      return sendResponse(res, 400, false, 'No file uploaded.');
    }

    // Return the file URL - construct full URL based on request
    // Filename is already sanitized in upload middleware, so no encoding needed
    const protocol = req.protocol;
    const host = req.get('host');
    const fileUrl = `${protocol}://${host}/uploads/services/${req.file.filename}`;
    
    sendResponse(res, 200, true, 'Image uploaded successfully', {
      imageUrl: fileUrl,
      filename: req.file.filename
    });
  });
};

module.exports = {
  uploadServiceImage
};

