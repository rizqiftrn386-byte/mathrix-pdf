import { useRef, useState } from "react";

export default function Dropzone({
  file,
  onFileSelect,
  accept = "application/pdf",
  label = "Seret & lepas file PDF di sini, atau klik untuk memilih",
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    if (files && files[0]) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
        isDragging
          ? "border-indigo-500 bg-indigo-50"
          : file
          ? "border-emerald-500 bg-emerald-50/50"
          : "border-slate-300 hover:border-indigo-400 bg-white"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {file ? (
        <div className="space-y-1">
          <p className="text-emerald-700 font-semibold text-base">📄 {file.name}</p>
          <p className="text-xs text-slate-500">
            Ukuran: {(file.size / 1024 / 1024).toFixed(2)} MB • Klik untuk mengganti file
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-3xl">📥</div>
          <p className="text-slate-700 font-medium">{label}</p>
          <p className="text-xs text-slate-400">
            100% diproses aman di browser (Client-Side Privacy)
          </p>
        </div>
      )}
    </div>
  );
}
