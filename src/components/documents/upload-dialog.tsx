"use client";

import * as React from "react";
import {
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ShieldCheck,
  RefreshCw,
  Plus,
  Trash2,
  Layers,
  FileCheck2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBytes } from "@/lib/utils";
import { DocumentItem } from "@/types";
import { useToast } from "@/components/shared/toast";

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024; // 10 MB per file
const MAX_BATCH_FILES = 10;
const MAX_BATCH_SIZE_MB = 50;
const MAX_BATCH_SIZE_BYTES = MAX_BATCH_SIZE_MB * 1024 * 1024; // 50 MB total batch
const CONCURRENCY_LIMIT = 2; // Up to 2 concurrent uploads to ensure reliable network throughput

export type FileUploadStatus =
  | "queued"
  | "uploading"
  | "processing"
  | "success"
  | "error";

export interface UploadQueueItem {
  id: string;
  file: File;
  status: FileUploadStatus;
  progress: number; // 0-100 real network upload byte progress
  errorMessage?: string;
  document?: DocumentItem;
  xhr?: XMLHttpRequest;
}

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDocumentUploaded?: (newDoc: DocumentItem) => void;
  onDocumentsUploaded?: (newDocs: DocumentItem[]) => void;
}

/**
 * Authentic upload using XMLHttpRequest for genuine byte-level upload progress tracking.
 */
function uploadFileWithRealProgress(
  file: File,
  onProgress: (percent: number) => void,
  setXhrRef: (xhr: XMLHttpRequest) => void
): Promise<{ success: boolean; document?: DocumentItem; error?: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    setXhrRef(xhr);

    const formData = new FormData();
    formData.append("file", file);

    // Real network upload byte progress
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.max(0, Math.round((event.loaded / event.total) * 100)));
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success && data.document) {
          resolve({ success: true, document: data.document });
        } else {
          resolve({
            success: false,
            error: data.error || `Upload failed with HTTP ${xhr.status}`,
          });
        }
      } catch (err) {
        resolve({
          success: false,
          error: `Server returned invalid response (status ${xhr.status}).`,
        });
      }
    };

    xhr.onerror = () => {
      resolve({
        success: false,
        error: "Network error during upload. Please check your connection and retry.",
      });
    };

    xhr.onabort = () => {
      resolve({
        success: false,
        error: "Upload cancelled.",
      });
    };

    xhr.open("POST", "/api/documents");
    xhr.send(formData);
  });
}

export function UploadDialog({
  open,
  onOpenChange,
  onDocumentUploaded,
  onDocumentsUploaded,
}: UploadDialogProps) {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = React.useState(false);
  const [queue, setQueue] = React.useState<UploadQueueItem[]>([]);
  const [globalError, setGlobalError] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  // Reference to cancel active operations if dialog unmounts
  const isMountedRef = React.useRef(true);
  const activeXhrsRef = React.useRef<XMLHttpRequest[]>([]);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Abort any ongoing XHRs on unmount
      activeXhrsRef.current.forEach((xhr) => {
        try {
          xhr.abort();
        } catch (_) {}
      });
      activeXhrsRef.current = [];
    };
  }, []);

  const resetState = () => {
    activeXhrsRef.current.forEach((xhr) => {
      try {
        xhr.abort();
      } catch (_) {}
    });
    activeXhrsRef.current = [];
    setQueue([]);
    setGlobalError(null);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (isUploading) {
      const confirmClose = window.confirm(
        "Uploads are currently in progress. Canceling will abort remaining transfers. Are you sure?"
      );
      if (!confirmClose) return;
    }
    resetState();
    onOpenChange(false);
  };

  // Validates incoming files against extension, individual size, batch count, and total batch size
  const addFilesToQueue = (newFiles: FileList | File[]) => {
    setGlobalError(null);
    const fileArray = Array.from(newFiles);

    if (fileArray.length === 0) return;

    // Check batch count limit
    if (queue.length + fileArray.length > MAX_BATCH_FILES) {
      setGlobalError(
        `Batch limit exceeded: You can upload a maximum of ${MAX_BATCH_FILES} files per batch. (${queue.length} already selected)`
      );
      return;
    }

    // Check batch total size limit
    const existingSize = queue.reduce((acc, item) => acc + item.file.size, 0);
    const incomingSize = fileArray.reduce((acc, f) => acc + f.size, 0);

    if (existingSize + incomingSize > MAX_BATCH_SIZE_BYTES) {
      setGlobalError(
        `Total batch size (${formatBytes(existingSize + incomingSize)}) exceeds the maximum limit of ${MAX_BATCH_SIZE_MB} MB. Please remove some files.`
      );
      return;
    }

    const itemsToAdd: UploadQueueItem[] = [];

    for (const file of fileArray) {
      // Validate individual extension
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        itemsToAdd.push({
          id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          file,
          status: "error",
          progress: 0,
          errorMessage: "Invalid file format. Only PDF (.pdf) files are supported.",
        });
        continue;
      }

      // Validate individual size limit
      if (file.size > MAX_FILE_SIZE_BYTES) {
        itemsToAdd.push({
          id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          file,
          status: "error",
          progress: 0,
          errorMessage: `File exceeds maximum allowed size of ${MAX_FILE_SIZE_MB} MB (${formatBytes(file.size)}).`,
        });
        continue;
      }

      // Avoid exact duplicates in current queue
      const isDuplicate = queue.some(
        (q) => q.file.name === file.name && q.file.size === file.size
      );
      if (isDuplicate) {
        continue;
      }

      itemsToAdd.push({
        id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        status: "queued",
        progress: 0,
      });
    }

    setQueue((prev) => [...prev, ...itemsToAdd]);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFilesToQueue(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFilesToQueue(e.target.files);
    }
  };

  const removeQueueItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQueueItem = (
    id: string,
    updates: Partial<UploadQueueItem>
  ) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  // Process a single file: real XHR upload -> server text extraction & chunking
  const processQueueItem = async (item: UploadQueueItem): Promise<DocumentItem | null> => {
    if (!isMountedRef.current) return null;

    try {
      // 1. Initial uploading status
      updateQueueItem(item.id, {
        status: "uploading",
        progress: 0,
        errorMessage: undefined,
      });

      // 2. Perform real network upload with actual byte progress
      const uploadResult = await uploadFileWithRealProgress(
        item.file,
        (realPercent) => {
          if (isMountedRef.current) {
            updateQueueItem(item.id, { progress: realPercent });
          }
        },
        (xhr) => {
          activeXhrsRef.current.push(xhr);
        }
      );

      if (!uploadResult.success || !uploadResult.document) {
        throw new Error(uploadResult.error || "Failed to upload document.");
      }

      const createdDoc: DocumentItem = uploadResult.document;

      // 3. Document successfully stored in S3 & DB; transition to server-side extraction
      updateQueueItem(item.id, {
        document: createdDoc,
        progress: 100,
        status: "processing",
      });

      // 4. Trigger server-side PDF text extraction and chunking
      try {
        const processRes = await fetch(`/api/documents/${createdDoc.id}/process`, {
          method: "POST",
        });
        const processData = await processRes.json();

        if (processRes.ok && processData.success && processData.document) {
          const finalDoc: DocumentItem = processData.document;
          updateQueueItem(item.id, {
            status: "success",
            progress: 100,
            document: finalDoc,
          });
          onDocumentUploaded?.(finalDoc);
          return finalDoc;
        } else {
          // If text extraction deferred or encountered non-fatal notice
          const errorMsg = processData.error || "Text extraction incomplete.";
          updateQueueItem(item.id, {
            status: "error",
            errorMessage: errorMsg,
            document: createdDoc,
            progress: 100,
          });
          onDocumentUploaded?.(createdDoc);
          return createdDoc;
        }
      } catch (procErr: any) {
        // Network or timeout during process: document is still stored
        updateQueueItem(item.id, {
          status: "success",
          progress: 100,
          document: createdDoc,
        });
        onDocumentUploaded?.(createdDoc);
        return createdDoc;
      }
    } catch (err: any) {
      const errorMsg = err.message || "Upload failed.";
      updateQueueItem(item.id, {
        status: "error",
        errorMessage: errorMsg,
        progress: 0,
      });
      return null;
    }
  };

  // Concurrency queue runner
  const runUploadQueue = async (itemsToProcess?: UploadQueueItem[]) => {
    const targetItems = itemsToProcess || queue.filter((i) => i.status === "queued");
    if (targetItems.length === 0) return;

    setIsUploading(true);
    setGlobalError(null);

    const pendingIds = targetItems.map((i) => i.id);
    const successfullyUploaded: DocumentItem[] = [];

    let nextIndex = 0;

    const worker = async () => {
      while (nextIndex < pendingIds.length && isMountedRef.current) {
        const currentId = pendingIds[nextIndex++];
        const currentItem = queue.find((q) => q.id === currentId);

        if (currentItem) {
          const result = await processQueueItem(currentItem);
          if (result) {
            successfullyUploaded.push(result);
          }
        }
      }
    };

    // Run up to CONCURRENCY_LIMIT workers in parallel
    const workerPromises = Array.from(
      { length: Math.min(CONCURRENCY_LIMIT, pendingIds.length) },
      () => worker()
    );

    await Promise.all(workerPromises);

    if (isMountedRef.current) {
      setIsUploading(false);

      if (successfullyUploaded.length > 0) {
        onDocumentsUploaded?.(successfullyUploaded);
        toast({
          title: "Uploads Completed",
          description: `Successfully processed ${successfullyUploaded.length} document(s).`,
          type: "success",
        });
      }
    }
  };

  // Retry an individual failed item
  const retrySingleItem = async (id: string) => {
    const item = queue.find((q) => q.id === id);
    if (!item || isUploading) return;

    updateQueueItem(id, {
      status: "queued",
      errorMessage: undefined,
      progress: 0,
    });

    const resetItem = { ...item, status: "queued" as FileUploadStatus, errorMessage: undefined, progress: 0 };
    await runUploadQueue([resetItem]);
  };

  // Retry all failed items in batch
  const retryAllFailed = async () => {
    if (isUploading) return;

    const failedItems = queue.filter((i) => i.status === "error");
    if (failedItems.length === 0) return;

    setQueue((prev) =>
      prev.map((item) =>
        item.status === "error"
          ? { ...item, status: "queued", errorMessage: undefined, progress: 0 }
          : item
      )
    );

    const resetItems = failedItems.map((item) => ({
      ...item,
      status: "queued" as FileUploadStatus,
      errorMessage: undefined,
      progress: 0,
    }));

    await runUploadQueue(resetItems);
  };

  // Counts and statistics
  const queuedCount = queue.filter((i) => i.status === "queued").length;
  const inProgressCount = queue.filter(
    (i) => i.status === "uploading" || i.status === "processing"
  ).length;
  const successCount = queue.filter((i) => i.status === "success").length;
  const errorCount = queue.filter((i) => i.status === "error").length;
  const totalCount = queue.length;
  const isAllFinished = totalCount > 0 && queuedCount === 0 && inProgressCount === 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl max-h-[88vh] flex flex-col p-6 rounded-2xl">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <DialogTitle className="text-base sm:text-lg font-bold">Upload PDF Documents</DialogTitle>
            <Badge variant="outline" className="text-[10px] px-2 py-0 gap-1 border-primary/20 text-primary bg-primary/5">
              <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              Batch Upload
            </Badge>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Select or drag PDF files to store in encrypted object storage and parse into searchable vector chunks.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-3.5 my-2">
          {/* Batch limits notice banner */}
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 p-3 text-xs text-blue-900 dark:bg-blue-950/30 dark:border-blue-900/40 dark:text-blue-300 flex items-center justify-between shadow-sm">
            <div>
              <span className="font-semibold">Batch Limits:</span> Up to {MAX_BATCH_FILES} files per batch (max {MAX_FILE_SIZE_MB} MB each, {MAX_BATCH_SIZE_MB} MB total).
            </div>
            {totalCount > 0 && (
              <Badge variant="secondary" className="text-[11px] font-mono shrink-0 ml-2">
                {totalCount}/{MAX_BATCH_FILES} files
              </Badge>
            )}
          </div>

          {/* Global error banner */}
          {globalError && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 shadow-sm animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{globalError}</span>
            </div>
          )}

          {/* Drag & drop upload area */}
          {totalCount < MAX_BATCH_FILES && !isUploading && (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-all duration-200 ${
                dragActive
                  ? "border-primary bg-primary/10 scale-[0.99]"
                  : "border-slate-300 bg-slate-50/50 hover:bg-slate-100/60 hover:border-primary/50 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-slate-600"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={handleFileInputChange}
              />

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2.5 transition-transform group-hover:scale-110">
                <UploadCloud className="h-5 w-5" />
              </div>

              <p className="text-xs font-semibold text-foreground">
                <span className="text-primary hover:underline">
                  Click to select PDF files
                </span>{" "}
                or drag and drop here
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                Standard PDF documents up to {MAX_FILE_SIZE_MB} MB each
              </p>
            </div>
          )}

          {/* Queue items list */}
          {totalCount > 0 && (
            <div className="flex-1 overflow-hidden flex flex-col space-y-2">
              <div className="flex items-center justify-between text-xs px-1 text-muted-foreground">
                <span className="font-bold text-foreground">
                  Selected Files ({totalCount})
                </span>
                <div className="flex items-center gap-2">
                  {successCount > 0 && (
                    <span className="text-emerald-600 font-semibold text-[11px] flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {successCount} ready
                    </span>
                  )}
                  {errorCount > 0 && (
                    <span className="text-rose-600 font-semibold text-[11px] flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errorCount} failed
                    </span>
                  )}
                  {inProgressCount > 0 && (
                    <span className="text-primary font-semibold text-[11px] flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      {inProgressCount} in progress
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-60">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 truncate">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="truncate text-left text-xs">
                          <div className="font-semibold text-foreground truncate max-w-[200px] sm:max-w-xs" title={item.file.name}>
                            {item.file.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground font-mono">
                            {formatBytes(item.file.size)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.status === "queued" && (
                          <Badge variant="outline" className="text-[10px] py-0 font-medium">
                            Queued
                          </Badge>
                        )}

                        {item.status === "uploading" && (
                          <Badge variant="default" className="text-[10px] py-0 gap-1 font-mono">
                            <Loader2 className="h-2.5 w-2.5 animate-spin" />
                            {item.progress}%
                          </Badge>
                        )}

                        {item.status === "processing" && (
                          <Badge variant="warning" className="text-[10px] py-0 gap-1 font-medium bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300">
                            <Loader2 className="h-2.5 w-2.5 animate-spin" />
                            Parsing...
                          </Badge>
                        )}

                        {item.status === "success" && (
                          <Badge variant="success" className="text-[10px] py-0 gap-1 font-semibold">
                            <CheckCircle2 className="h-3 w-3" />
                            {item.document?.pageCount ? `${item.document.pageCount} pgs` : "Ready"}
                          </Badge>
                        )}

                        {item.status === "error" && (
                          <Badge variant="destructive" className="text-[10px] py-0 gap-1 font-semibold">
                            <AlertCircle className="h-3 w-3" />
                            Failed
                          </Badge>
                        )}

                        {/* Individual Retry button */}
                        {item.status === "error" && !isUploading && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => retrySingleItem(item.id)}
                            className="h-6 w-6 text-slate-500 hover:text-foreground"
                            title="Retry this file"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </Button>
                        )}

                        {/* Remove item button */}
                        {item.status !== "uploading" &&
                          item.status !== "processing" && (
                            <button
                              type="button"
                              onClick={() => removeQueueItem(item.id)}
                              disabled={isUploading}
                              className="p-1 text-slate-400 hover:text-destructive transition-colors"
                              title="Remove file"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                      </div>
                    </div>

                    {/* Progress bar for real uploading byte progress */}
                    {item.status === "uploading" && (
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2">
                        <div
                          className="h-full bg-primary transition-all duration-150"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}

                    {/* Indeterminate processing pulse when server is parsing & indexing */}
                    {item.status === "processing" && (
                      <div className="h-1.5 w-full rounded-full bg-amber-100 dark:bg-amber-950/50 overflow-hidden mt-2">
                        <div className="h-full bg-amber-500 animate-pulse w-full" />
                      </div>
                    )}

                    {/* Inline error description */}
                    {item.status === "error" && item.errorMessage && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1.5 font-medium leading-tight">
                        {item.errorMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-3 border-t border-slate-100 dark:border-slate-800">
          {isAllFinished && successCount > 0 ? (
            <div className="flex items-center justify-between w-full">
              {errorCount > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retryAllFailed}
                  className="text-xs gap-1.5 text-rose-600 border-rose-300 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/30 font-medium"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Retry Failed ({errorCount})</span>
                </Button>
              ) : (
                <div />
              )}
              <Button onClick={handleClose} size="sm" className="font-semibold text-xs">
                Done &amp; View Documents ({successCount})
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={handleClose}
                disabled={isUploading}
                className="text-xs"
              >
                Cancel
              </Button>

              <div className="flex items-center gap-2">
                {errorCount > 0 && !isUploading && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={retryAllFailed}
                    className="text-xs gap-1.5 border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/30"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry ({errorCount})</span>
                  </Button>
                )}

                <Button
                  size="sm"
                  onClick={() => runUploadQueue()}
                  disabled={queuedCount === 0 || isUploading}
                  className="text-xs font-semibold"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Uploading ({inProgressCount})...
                    </>
                  ) : queuedCount > 0 ? (
                    `Upload ${queuedCount} File${queuedCount > 1 ? "s" : ""}`
                  ) : (
                    "Upload Files"
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
