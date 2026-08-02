import React, { useRef, useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { getImageUrl } from "../../config";
import "./ImageUploader.css";

/**
 * Uploads each picked file through `uploadFn` (which returns the stored path)
 * and reports the resulting list of paths back to the parent.
 */
const ImageUploader = ({ images = [], onChange, uploadFn, max = 6 }) => {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    setBusy(true);
    setError("");
    try {
      const uploaded = [];
      for (const file of files.slice(0, max - images.length)) {
        const path = await uploadFn(file);
        if (path) uploaded.push(path);
      }
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = (index) => onChange(images.filter((_, i) => i !== index));

  return (
    <div className="uploader">
      <div className="uploader-grid">
        {images.map((src, index) => (
          <div className="uploader-item" key={`${src}-${index}`}>
            <img src={getImageUrl(src)} alt={`Upload ${index + 1}`} />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label="Remove image"
            >
              <FiX />
            </button>
          </div>
        ))}

        {images.length < max && (
          <button
            type="button"
            className="uploader-add"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <FiPlus />
            <span>{busy ? "Uploading..." : "Add photo"}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />

      {error && <p className="field-error">{error}</p>}
      <p className="field-hint">
        Up to {max} images, 5 MB each. JPG or PNG works best.
      </p>
    </div>
  );
};

export default ImageUploader;
