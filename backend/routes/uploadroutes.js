const express = require("express");
const multer = require("multer");
const path = require("path");

const router = express.Router();

const { uploadFile } =
require("../controller/UploadController");

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }

});

const upload = multer({
    storage
});

router.post(
    "/upload",
    upload.single("document"),
    uploadFile
);

module.exports = router;