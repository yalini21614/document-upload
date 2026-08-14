const db = require("../db");

const uploadFile = (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            error: "No file was uploaded"
        });
    }

    const filename = req.file.filename;
    const filepath = req.file.path;

    const sql =
    "INSERT INTO documents(filename, filepath) VALUES (?, ?)";

    db.query(sql, [filename, filepath], (err) => {

        if (err) {
            return res.status(500).json({
                error: err
            });
        }

        res.json({
            message: "File Uploaded Successfully"
        });

    });

};

module.exports = {
    uploadFile
};