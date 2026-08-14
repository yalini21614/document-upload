import { useState, useRef } from "react";
import { UploadCloud, FileText, X, AlertCircle, CheckCircle2 } from "lucide-react";

function FileUpload() {
    const [file, setFile] = useState(null);
    const [isDragActive, setIsDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: string }
    const fileInputRef = useRef(null);

    const handleFileChange = (selectedFile) => {
        if (!selectedFile) return;
        setFile(selectedFile);
        setStatus(null);
        setProgress(0);
    };

    const onDragOver = (e) => {
        e.preventDefault();
        setIsDragActive(true);
    };

    const onDragLeave = () => {
        setIsDragActive(false);
    };

    const onDrop = (e) => {
        e.preventDefault();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setStatus({ type: "error", message: "Please select a file first." });
            return;
        }

        setUploading(true);
        setStatus(null);
        setProgress(10);

        const formData = new FormData();
        formData.append("document", file);

        try {
            // Simulate incremental upload progress
            const interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(interval);
                        return 90;
                    }
                    return prev + 20;
                });
            }, 100);

            const response = await fetch("http://localhost:5000/api/upload", {
                method: "POST",
                body: formData,
            });

            clearInterval(interval);
            setProgress(100);

            const data = await response.json();
            if (response.ok) {
                setStatus({
                    type: "success",
                    message: data.message || "File uploaded successfully!",
                });
                setFile(null); // Clear selected file after success
            } else {
                setStatus({
                    type: "error",
                    message: data.error?.message || data.error || "Upload failed. Please try again.",
                });
            }
        } catch (error) {
            setStatus({
                type: "error",
                message: "Server is unreachable. Make sure the backend is running.",
            });
        } finally {
            setUploading(false);
        }
    };

    const formatBytes = (bytes, decimals = 2) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
    };

    return (
        <div className="upload-card">
            <div className="card-header">
                <h2>Upload Document</h2>
                <p>Securely upload your files to the server</p>
            </div>

            <div
                className={`dropzone ${isDragActive ? "active" : ""}`}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="file-input"
                    onChange={(e) => handleFileChange(e.target.files[0])}
                />
                
                <div className="dropzone-icon">
                    <UploadCloud size={32} />
                </div>
                
                <p className="dropzone-text">Drag & drop files here</p>
                <p className="dropzone-subtext">or click to browse from device</p>
            </div>

            {file && (
                <div className="selected-file-container">
                    <div className="file-details-icon">
                        <FileText size={20} />
                    </div>
                    <div className="file-details-info">
                        <p className="file-name">{file.name}</p>
                        <p className="file-size">{formatBytes(file.size)}</p>
                    </div>
                    <button
                        className="remove-file-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            setFile(null);
                        }}
                        disabled={uploading}
                        title="Remove file"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {uploading && (
                <div className="progress-bar-container">
                    <div className="progress-info">
                        <span>Uploading file...</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            )}

            {status && (
                <div className={`status-alert ${status.type}`}>
                    {status.type === "success" ? (
                        <CheckCircle2 size={16} />
                    ) : (
                        <AlertCircle size={16} />
                    )}
                    <span>{status.message}</span>
                </div>
            )}

            <button
                className="upload-btn"
                onClick={handleUpload}
                disabled={!file || uploading}
            >
                {uploading ? (
                    <>
                        <div className="spinner"></div>
                        <span>Uploading...</span>
                    </>
                ) : (
                    "Upload File"
                )}
            </button>
        </div>
    );
}

export default FileUpload;
