const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');

const s3 = require('../config/aws');

const upload = multer({
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            cb(new Error('Only image uploads are allowed'));
            return;
        }

        cb(null, true);
    },
    storage: multerS3({
        s3: s3,
        bucket: process.env.S3_POSTERS_BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,

        metadata: function (req, file, cb) {
            cb(null, {
                fieldName: file.fieldname
            });
        },

        key: function (req, file, cb) {
            const fileName = `posters/${uuidv4()}-${Date.now()}-${file.originalname}`;
            cb(null, fileName);
        }
    })
});

module.exports = upload;