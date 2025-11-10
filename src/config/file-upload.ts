import fileUpload from 'express-fileupload';

const fileUploadConfig = (): fileUpload.Options => ({
 createParentPath: true,
 limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
 useTempFiles: false,
 //  tempFileDir: path.join('public', 'temp-uploads'),
});

export default fileUploadConfig;
