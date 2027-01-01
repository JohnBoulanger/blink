import { useRef } from "react";
import "./style.css";

interface FileUploadProps {
  // what the file is, for screen readers, e.g. "Resume"
  title: string;
  accept: string;
  // link to the uploaded file, if there is one
  fileUrl: string | null;
  fileLabel: string;
  emptyLabel: string;
  // button text when a file exists and when it does not
  replaceLabel: string;
  uploadLabel: string;
  busy?: boolean;
  disabled?: boolean;
  onSelect: (file: File) => void;
}

// one line: the current file, then a button that opens the hidden file picker
export default function FileUpload({
  title,
  accept,
  fileUrl,
  fileLabel,
  emptyLabel,
  replaceLabel,
  uploadLabel,
  busy = false,
  disabled = false,
  onSelect,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="FileUpload">
      {fileUrl ? (
        <a href={fileUrl} target="_blank" rel="noreferrer" className="text-link">
          {fileLabel}
        </a>
      ) : (
        <span className="file-upload-empty">{emptyLabel}</span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
          // allow picking the same file again
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="file-upload-button"
        aria-label={`${fileUrl ? replaceLabel : uploadLabel}, ${title}`}
        onClick={() => inputRef.current?.click()}
        disabled={busy || disabled}
      >
        {busy && <span className="btn-spinner" aria-hidden="true" />}
        {busy ? "Uploading…" : fileUrl ? replaceLabel : uploadLabel}
      </button>
    </div>
  );
}
