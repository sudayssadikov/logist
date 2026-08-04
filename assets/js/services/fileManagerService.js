/**
 * LogiFlow File Manager Service
 * File upload simulation, metadata CRUD, drag & drop support
 * Backend-ready: mirrors POST /api/files, GET /api/files, DELETE /api/files/:id
 */

const fileManagerService = {
  getFiles() {
    return storage.getCollection(storage.keys.FILES);
  },

  getFileById(id) {
    return storage.getById(storage.keys.FILES, id);
  },

  uploadFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileData = {
          id: "FILE-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
          name: file.name,
          originalName: file.name,
          type: file.type,
          size: file.size,
          sizeFormatted: this.formatFileSize(file.size),
          extension: file.name.split(".").pop().toLowerCase(),
          category: this.getCategory(file.type),
          icon: this.getFileIcon(file.name),
          preview: file.type.startsWith("image/") ? e.target.result : null,
          uploadedAt: new Date().toISOString(),
          uploadedBy: this._getCurrentUserName()
        };

        storage.post(storage.keys.FILES, fileData);
        if (typeof activityLogService !== "undefined") {
          activityLogService.log("file_uploaded", `File "${file.name}" uploaded (${fileData.sizeFormatted})`, { fileId: fileData.id });
        }
        resolve(fileData);
      };
      reader.readAsDataURL(file);
    });
  },

  renameFile(id, newName) {
    return storage.put(storage.keys.FILES, id, { name: newName });
  },

  deleteFile(id) {
    const file = this.getFileById(id);
    if (typeof activityLogService !== "undefined" && file) {
      activityLogService.log("file_deleted", `File "${file.name}" deleted`, { fileId: id });
    }
    return storage.delete(storage.keys.FILES, id);
  },

  getFilesByCategory(category) {
    return storage.getByField(storage.keys.FILES, "category", category);
  },

  searchFiles(query) {
    const q = query.toLowerCase();
    return storage.query(storage.keys.FILES, f =>
      (f.name || "").toLowerCase().includes(q) ||
      (f.extension || "").toLowerCase().includes(q)
    );
  },

  formatFileSize(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  },

  getCategory(mimeType) {
    if (!mimeType) return "other";
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType === "application/pdf") return "pdf";
    if (mimeType.includes("word") || mimeType.includes("document")) return "document";
    if (mimeType.includes("sheet") || mimeType.includes("excel")) return "spreadsheet";
    if (mimeType.includes("zip") || mimeType.includes("rar") || mimeType.includes("compressed")) return "archive";
    return "other";
  },

  getFileIcon(filename) {
    const ext = (filename || "").split(".").pop().toLowerCase();
    const icons = {
      pdf: "fa-file-pdf text-rose-500",
      doc: "fa-file-word text-blue-500",
      docx: "fa-file-word text-blue-500",
      xls: "fa-file-excel text-emerald-500",
      xlsx: "fa-file-excel text-emerald-500",
      csv: "fa-file-csv text-emerald-500",
      zip: "fa-file-zipper text-amber-500",
      rar: "fa-file-zipper text-amber-500",
      jpg: "fa-file-image text-indigo-500",
      jpeg: "fa-file-image text-indigo-500",
      png: "fa-file-image text-indigo-500",
      gif: "fa-file-image text-indigo-500",
      webp: "fa-file-image text-indigo-500",
      svg: "fa-file-image text-violet-500",
      mp4: "fa-file-video text-pink-500",
      txt: "fa-file-lines text-slate-400"
    };
    return icons[ext] || "fa-file text-slate-400";
  },

  getSupportedTypes() {
    return ["image/*", ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".zip", ".rar"];
  },

  getStats() {
    const files = this.getFiles();
    const totalSize = files.reduce((s, f) => s + (f.size || 0), 0);
    return {
      totalFiles: files.length,
      totalSize: this.formatFileSize(totalSize),
      images: files.filter(f => f.category === "image").length,
      documents: files.filter(f => f.category === "document" || f.category === "pdf").length,
      spreadsheets: files.filter(f => f.category === "spreadsheet").length,
      archives: files.filter(f => f.category === "archive").length
    };
  },

  _getCurrentUserName() {
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    return user ? `${user.firstName} ${user.lastName}` : "System";
  }
};
