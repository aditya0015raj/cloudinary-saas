"use client";

import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function VideoUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const router = useRouter();
  const MAX_FILE_SIZE = 70 * 1024 * 1024;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setError(null);

    if (selectedFile) {
      if (selectedFile.size > MAX_FILE_SIZE) {
        setError(
          `File size too large. Maximum size is ${(MAX_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB`
        );
        setFile(null);
        return;
      }

      if (!selectedFile.type.startsWith("video/")) {
        setError("Please select a valid video file");
        setFile(null);
        return;
      }

      setFile(selectedFile);
    }
  };

  const validateForm = (): boolean => {
    if (!file) {
      setError("Please select a video file");
      return false;
    }

    if (!title.trim()) {
      setError("Please enter a title");
      return false;
    }

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file!);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("originalSize", file!.size.toString());

    try {
      const response = await axios.post("/api/video-upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          setUploadProgress(percentCompleted);
        },
      });

      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        setFile(null);
        setTitle("");
        setDescription("");
        setUploadProgress(0);

        // Redirect after 2 seconds
        setTimeout(() => {
          router.push("/home");
        }, 2000);
      }
    } catch (error) {
      console.error("Upload error:", error);

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 413) {
          setError("File is too large. Please upload a smaller video.");
        } else if (error.response?.data?.message) {
          setError(error.response.data.message);
        } else {
          setError(
            error.message || "Failed to upload video. Please try again."
          );
        }
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Upload Video</h1>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          {/* Success Alert */}
          {success && (
            <div className="alert alert-success mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="stroke-current shrink-0 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>Video uploaded successfully! Redirecting...</span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="stroke-current shrink-0 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 14l-2-2m0 0l-2-2m2 2l2-2m-2 2l-2 2m0 0l2 2m-2-2l2 2"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title Input */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Video Title *</span>
              </label>
              <input
                type="text"
                placeholder="Enter video title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                className="input input-bordered w-full"
                disabled={isUploading}
              />
              <label className="label">
                <span className="label-text-alt">
                  {title.length}/100 characters
                </span>
              </label>
            </div>

            {/* Description Input */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Description</span>
              </label>
              <textarea
                placeholder="Enter video description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="textarea textarea-bordered w-full h-24"
                disabled={isUploading}
              />
              <label className="label">
                <span className="label-text-alt">
                  {description.length}/500 characters
                </span>
              </label>
            </div>

            {/* Video File Input */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Video File *</span>
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="file-input file-input-bordered w-full"
                disabled={isUploading}
              />
              <label className="label">
                <span className="label-text-alt text-xs">
                  Max file size: {(MAX_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB
                </span>
              </label>

              {/* File Info */}
              {file && (
                <div className="mt-3 p-3 bg-info bg-opacity-20 rounded-lg">
                  <p className="text-sm">
                    <strong>Selected:</strong> {file.name}
                  </p>
                  <p className="text-sm">
                    <strong>Size:</strong>{" "}
                    {(file.size / (1024 * 1024)).toFixed(2)}MB
                  </p>
                </div>
              )}
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <progress
                  className="progress progress-primary w-full"
                  value={uploadProgress}
                  max="100"
                ></progress>
              </div>
            )}

            {/* Submit Button */}
            <div className="card-actions justify-between mt-6">
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isUploading || !file || !title.trim()}
              >
                {isUploading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Uploading...
                  </>
                ) : (
                  "Upload Video"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}