const s3 = require('../config/aws');

async function uploadBufferToS3({ buffer, key, contentType, bucket = process.env.S3_POSTERS_BUCKET }) {
    const response = await s3
        .upload({
            Bucket: bucket,
            Key: key,
            Body: buffer,
            ContentType: contentType
        })
        .promise();

    return response;
}

module.exports = {
    uploadBufferToS3
};