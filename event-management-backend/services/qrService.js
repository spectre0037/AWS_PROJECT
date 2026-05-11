const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

const { uploadBufferToS3 } = require('./storageService');

async function createTicketQrCode({ ticketId, eventId, studentId, ticketCode }) {
    const qrPayload = JSON.stringify({
        ticketId,
        eventId,
        studentId,
        ticketCode,
        generatedAt: new Date().toISOString()
    });

    const buffer = await QRCode.toBuffer(qrPayload, {
        type: 'png',
        scale: 10,
        margin: 2,
        errorCorrectionLevel: 'M'
    });

    const key = `qr-codes/${ticketId}-${ticketCode || uuidv4()}.png`;
    const uploaded = await uploadBufferToS3({
        buffer,
        key,
        contentType: 'image/png'
    });

    return {
        qrBuffer: buffer,
        qrUrl: uploaded.Location,
        qrKey: key
    };
}

module.exports = {
    createTicketQrCode
};