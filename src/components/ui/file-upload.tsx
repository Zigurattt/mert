"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileArchiveIcon,
  FileIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  GridIcon,
  HeadphonesIcon,
  ImageIcon,
  ListIcon,
  SearchIcon,
  SortAscIcon,
  SortDescIcon,
  Trash2Icon,
  UploadCloudIcon,
  UploadIcon,
  VideoIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type InputHTMLAttributes,
} from "react"

export type FileMetadata = {
  name: string
  size: number
  type: string
  url: string
  id: string
}

export type FileWithPreview = {
  file: File | FileMetadata
  id: string
  preview?: string
}

export type FileUploadOptions = {
  maxFiles?: number
  maxSize?: number
  accept?: string
  multiple?: boolean
  initialFiles?: FileMetadata[]
  onFilesChange?: (files: FileWithPreview[]) => void
  onFilesAdded?: (addedFiles: FileWithPreview[]) => void
}

export type FileUploadState = {
  files: FileWithPreview[]
  isDragging: boolean
  errors: string[]
}

export type FileUploadActions = {
  addFiles: (files: FileList | File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  clearErrors: () => void
  handleDragEnter: (e: DragEvent) => void
  handleDragLeave: (e: DragEvent) => void
  handleDragOver: (e: DragEvent) => void
  handleDrop: (e: DragEvent) => void
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void
  openFileDialog: () => void
  getInputProps: (
    props?: InputHTMLAttributes<HTMLInputElement>
  ) => InputHTMLAttributes<HTMLInputElement> & {
    ref: React.Ref<HTMLInputElement>
  }
}

export const useFileUpload = (
  options: FileUploadOptions = {}
): [FileUploadState, FileUploadActions] => {
  const {
    maxFiles = Infinity,
    maxSize = Infinity,
    accept = "*",
    multiple = false,
    initialFiles = [],
    onFilesChange,
    onFilesAdded,
  } = options

  const [state, setState] = useState<FileUploadState>({
    files: initialFiles.map((file) => ({
      file,
      id: file.id,
      preview: file.url,
    })),
    isDragging: false,
    errors: [],
  })

  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback(
    (file: File | FileMetadata): string | null => {
      if (file instanceof File) {
        if (file.size > maxSize) {
          return `"${file.name}" dosyası maksimum ${formatBytes(maxSize)} boyutunu aşıyor.`
        }
      } else {
        if (file.size > maxSize) {
          return `"${file.name}" dosyası maksimum ${formatBytes(maxSize)} boyutunu aşıyor.`
        }
      }

      if (accept !== "*") {
        const acceptedTypes = accept.split(",").map((type) => type.trim())
        const fileType = file instanceof File ? file.type || "" : file.type
        const fileExtension = `.${file instanceof File ? file.name.split(".").pop() : file.name.split(".").pop()}`

        const isAccepted = acceptedTypes.some((type) => {
          if (type.startsWith(".")) {
            return fileExtension.toLowerCase() === type.toLowerCase()
          }
          if (type.endsWith("/*")) {
            const baseType = type.split("/")[0]
            return fileType.startsWith(`${baseType}/`)
          }
          return fileType === type
        })

        if (!isAccepted) {
          return `"${file instanceof File ? file.name : file.name}" kabul edilen dosya türü değil.`
        }
      }

      return null
    },
    [accept, maxSize]
  )

  const createPreview = useCallback(
    (file: File | FileMetadata): string | undefined => {
      if (file instanceof File) {
        return URL.createObjectURL(file)
      }
      return file.url
    },
    []
  )

  const generateUniqueId = useCallback((file: File | FileMetadata): string => {
    if (file instanceof File) {
      return `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    }
    return file.id
  }, [])

  const clearFiles = useCallback(() => {
    setState((prev) => {
      prev.files.forEach((file) => {
        if (
          file.preview &&
          file.file instanceof File &&
          file.file.type.startsWith("image/")
        ) {
          URL.revokeObjectURL(file.preview)
        }
      })

      if (inputRef.current) {
        inputRef.current.value = ""
      }

      const newState = {
        ...prev,
        files: [],
        errors: [],
      }

      onFilesChange?.(newState.files)
      return newState
    })
  }, [onFilesChange])

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      if (!newFiles || newFiles.length === 0) return

      const newFilesArray = Array.from(newFiles)
      const errors: string[] = []

      setState((prev) => ({ ...prev, errors: [] }))

      if (!multiple) {
        clearFiles()
      }

      if (
        multiple &&
        maxFiles !== Infinity &&
        state.files.length + newFilesArray.length > maxFiles
      ) {
        errors.push(`Maksimum ${maxFiles} dosya yükleyebilirsiniz.`)
        setState((prev) => ({ ...prev, errors }))
        return
      }

      const validFiles: FileWithPreview[] = []

      newFilesArray.forEach((file) => {
        if (multiple) {
          const isDuplicate = state.files.some(
            (existingFile) =>
              existingFile.file.name === file.name &&
              existingFile.file.size === file.size
          )

          if (isDuplicate) {
            return
          }
        }

        if (file.size > maxSize) {
          errors.push(
            multiple
              ? `Bazı dosyalar maksimum ${formatBytes(maxSize)} boyutunu aşıyor.`
              : `Dosya maksimum ${formatBytes(maxSize)} boyutunu aşıyor.`
          )
          return
        }

        const error = validateFile(file)
        if (error) {
          errors.push(error)
        } else {
          validFiles.push({
            file,
            id: generateUniqueId(file),
            preview: createPreview(file),
          })
        }
      })

      if (validFiles.length > 0) {
        onFilesAdded?.(validFiles)

        setState((prev) => {
          const newFiles = !multiple
            ? validFiles
            : [...prev.files, ...validFiles]
          onFilesChange?.(newFiles)
          return {
            ...prev,
            files: newFiles,
            errors,
          }
        })
      } else if (errors.length > 0) {
        setState((prev) => ({
          ...prev,
          errors,
        }))
      }

      if (inputRef.current) {
        inputRef.current.value = ""
      }
    },
    [
      state.files,
      maxFiles,
      multiple,
      maxSize,
      validateFile,
      createPreview,
      generateUniqueId,
      clearFiles,
      onFilesChange,
      onFilesAdded,
    ]
  )

  const removeFile = useCallback(
    (id: string) => {
      setState((prev) => {
        const fileToRemove = prev.files.find((file) => file.id === id)
        if (
          fileToRemove &&
          fileToRemove.preview &&
          fileToRemove.file instanceof File &&
          fileToRemove.file.type.startsWith("image/")
        ) {
          URL.revokeObjectURL(fileToRemove.preview)
        }

        const newFiles = prev.files.filter((file) => file.id !== id)
        onFilesChange?.(newFiles)

        return {
          ...prev,
          files: newFiles,
          errors: [],
        }
      })
    },
    [onFilesChange]
  )

  const clearErrors = useCallback(() => {
    setState((prev) => ({
      ...prev,
      errors: [],
    }))
  }, [])

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setState((prev) => ({ ...prev, isDragging: true }))
  }, [])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (e.currentTarget.contains(e.relatedTarget as Node)) {
      return
    }

    setState((prev) => ({ ...prev, isDragging: false }))
  }, [])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setState((prev) => ({ ...prev, isDragging: false }))

      if (inputRef.current?.disabled) {
        return
      }

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        if (!multiple) {
          const file = e.dataTransfer.files[0]
          addFiles([file])
        } else {
          addFiles(e.dataTransfer.files)
        }
      }
    },
    [addFiles, multiple]
  )

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files)
      }
    },
    [addFiles]
  )

  const openFileDialog = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.click()
    }
  }, [])

  const getInputProps = useCallback(
    (props: InputHTMLAttributes<HTMLInputElement> = {}) => {
      return {
        ...props,
        type: "file" as const,
        onChange: handleFileChange,
        accept: props.accept || accept,
        multiple: props.multiple !== undefined ? props.multiple : multiple,
        ref: inputRef,
      }
    },
    [accept, multiple, handleFileChange]
  )

  return [
    state,
    {
      addFiles,
      removeFile,
      clearFiles,
      clearErrors,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      handleFileChange,
      openFileDialog,
      getInputProps,
    },
  ]
}

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]

  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

type UploadEntry = {
  id: string
  file: File | { name: string; type: string; size: number }
  preview?: string
}

const isRealFile = (f: unknown): f is File =>
  typeof window !== "undefined" && typeof File !== "undefined" && f instanceof File

const getName = (e: UploadEntry) => (isRealFile(e.file) ? e.file.name : e.file.name)
const getType = (e: UploadEntry) => (isRealFile(e.file) ? e.file.type : e.file.type || "")
const getSize = (e: UploadEntry) => (isRealFile(e.file) ? e.file.size : e.file.size ?? 0)

const getExt = (name: string) => {
  const dot = name.lastIndexOf(".")
  return dot > -1 ? name.slice(dot + 1).toLowerCase() : ""
}

const getPreviewUrl = (e: UploadEntry) => {
  return e.preview || (e as unknown as { url?: string }).url || ""
}

const niceSubtype = (mime: string) => {
  if (!mime) return "BİLİNMİYOR"
  const parts = mime.split("/")
  return (parts[1] || parts[0] || "bilinmiyor").toUpperCase()
}

const getFileIcon = (entry: UploadEntry) => {
  const name = getName(entry)
  const type = getType(entry)
  const ext = getExt(name)

  if (
    type.includes("pdf") ||
    ext === "pdf" ||
    type.includes("word") ||
    ext === "doc" ||
    ext === "docx" ||
    type.includes("text") ||
    ext === "txt" ||
    ext === "md"
  ) {
    return <FileTextIcon className="h-5 w-5 text-red-500" />
  }
  if (
    type.includes("zip") ||
    type.includes("archive") ||
    ext === "zip" ||
    ext === "rar" ||
    ext === "7z" ||
    ext === "tar"
  ) {
    return <FileArchiveIcon className="h-5 w-5 text-yellow-600" />
  }
  if (
    type.includes("excel") ||
    ext === "xls" ||
    ext === "xlsx" ||
    ext === "csv"
  ) {
    return <FileSpreadsheetIcon className="h-5 w-5 text-green-600" />
  }
  if (type.startsWith("video/") || ["mp4", "mov", "webm", "mkv"].includes(ext)) {
    return <VideoIcon className="h-5 w-5 text-purple-500" />
  }
  if (type.startsWith("audio/") || ["mp3", "wav", "flac", "m4a"].includes(ext)) {
    return <HeadphonesIcon className="h-5 w-5 text-pink-500" />
  }
  if (type.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) {
    return <ImageIcon className="h-5 w-5 text-blue-500" />
  }
  return <FileIcon className="h-5 w-5 text-muted-foreground" />
}

interface CaseFileUploadProps {
  initialFiles?: FileMetadata[]
  onFilesChange?: (files: FileWithPreview[]) => void
  maxSize?: number
  maxFiles?: number
  accept?: string
  disabled?: boolean
}

export function CaseFileUpload({
  initialFiles = [],
  onFilesChange,
  maxSize = 20 * 1024 * 1024,
  maxFiles = 20,
  accept,
  disabled = false,
}: CaseFileUploadProps) {
  const [view, setView] = React.useState<"list" | "grid">("list")
  const [query, setQuery] = React.useState("")
  const [sortBy, setSortBy] = React.useState<"name" | "type" | "size">("name")
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc")
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [copied, setCopied] = React.useState<string | null>(null)

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      clearFiles,
      getInputProps,
    },
  ] = useFileUpload({
    multiple: true,
    maxFiles,
    maxSize,
    initialFiles,
    accept,
    onFilesChange,
  })

  React.useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(null), 1200)
    return () => clearTimeout(t)
  }, [copied])

  const totalSize = React.useMemo(
    () => files.reduce((acc, f) => acc + getSize(f as UploadEntry), 0),
    [files]
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = q
      ? files.filter((f) => {
          const entry = f as UploadEntry
          const name = getName(entry).toLowerCase()
          const type = getType(entry).toLowerCase()
          const ext = getExt(name)
          return name.includes(q) || type.includes(q) || ext.includes(q)
        })
      : files

    const sorter = (a: FileWithPreview, b: FileWithPreview) => {
      const entryA = a as UploadEntry
      const entryB = b as UploadEntry
      let cmp = 0
      if (sortBy === "name") {
        cmp = getName(entryA).localeCompare(getName(entryB))
      } else if (sortBy === "type") {
        cmp = getType(entryA).localeCompare(getType(entryB))
      } else {
        cmp = getSize(entryA) - getSize(entryB)
      }
      return sortDir === "asc" ? cmp : -cmp
    }

    return [...base].sort(sorter)
  }, [files, query, sortBy, sortDir])

  const noneSelected = selected.size === 0

  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const toggleAll = () =>
    setSelected((prev) => {
      if (filtered.length === 0) return prev
      const everySelected = filtered.every((f) => prev.has(f.id))
      if (everySelected) return new Set()
      return new Set(filtered.map((f) => f.id))
    })

  const removeSelected = () => {
    filtered.forEach((f) => {
      if (selected.has(f.id)) removeFile(f.id)
    })
    setSelected(new Set())
  }

  const downloadOne = (entry: UploadEntry) => {
    const url = getPreviewUrl(entry)
    if (!url) return
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const downloadSelected = () => {
    filtered.forEach((f) => {
      if (selected.has(f.id)) downloadOne(f as UploadEntry)
    })
  }

  const copyLink = async (entry: UploadEntry) => {
    const url = getPreviewUrl(entry)
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopied(entry.id)
    } catch {
      // noop
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Top toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Dosyalar ({files.length})</span>
          <span className="text-xs text-muted-foreground">
            Toplam: {formatBytes(totalSize)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <SearchIcon className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara..."
              className="h-8 w-40 rounded-md border bg-background px-8 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Dosya ara"
            />
          </div>

          <div className="flex items-center gap-1">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-8 rounded-md border bg-background px-2 text-sm outline-none"
              aria-label="Sıralama"
            >
              <option value="name">Ad</option>
              <option value="type">Tür</option>
              <option value="size">Boyut</option>
            </select>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              aria-label="Sıralama yönünü değiştir"
            >
              {sortDir === "asc" ? (
                <SortAscIcon className="h-4 w-4" />
              ) : (
                <SortDescIcon className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="flex items-center gap-1 border rounded-md">
            <Button
              variant={view === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8 rounded-r-none"
              onClick={() => setView("list")}
              aria-label="Liste görünümü"
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "grid" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8 rounded-l-none"
              onClick={() => setView("grid")}
              aria-label="Izgara görünümü"
            >
              <GridIcon className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={openFileDialog}
              disabled={disabled}
            >
              <UploadIcon className="h-4 w-4 mr-1" />
              Dosya Ekle
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={clearFiles}
              disabled={files.length === 0 || disabled}
            >
              <Trash2Icon className="h-4 w-4 mr-1" />
              Tümünü Sil
            </Button>
          </div>
        </div>
      </div>

      {/* Drop area */}
      <div
        role="button"
        onClick={!disabled ? openFileDialog : undefined}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-dragging={isDragging || undefined}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors
          ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
          ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <input {...getInputProps()} className="sr-only" disabled={disabled} />
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="rounded-full bg-muted p-3">
            <UploadCloudIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">Dosyaları sürükleyip bırakın</p>
            <p className="text-xs text-muted-foreground mt-1">
              Maksimum {maxFiles} dosya · Dosya başına {formatBytes(maxSize)}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="mt-4" disabled={disabled}>
          <UploadIcon className="h-4 w-4 mr-2" />
          Dosya Seç
        </Button>
      </div>

      {/* Files list */}
      {filtered.length > 0 ? (
        <>
          {/* Bulk actions */}
          <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filtered.every((f) => selected.has(f.id)) && filtered.length > 0}
                onChange={toggleAll}
                className="h-4 w-4 rounded border-input"
                aria-label="Tümünü seç"
              />
              <span className="text-xs text-muted-foreground">
                {selected.size}/{filtered.length} seçili
              </span>
              {!noneSelected && (
                <span className="text-xs text-muted-foreground">
                  · {formatBytes(
                    filtered
                      .filter((f) => selected.has(f.id))
                      .reduce((acc, f) => acc + getSize(f as UploadEntry), 0)
                  )} toplam
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                disabled={noneSelected}
                onClick={downloadSelected}
              >
                <DownloadIcon className="h-3 w-3 mr-1" />
                İndir
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-destructive hover:text-destructive"
                disabled={noneSelected || disabled}
                onClick={removeSelected}
              >
                <Trash2Icon className="h-3 w-3 mr-1" />
                Sil
              </Button>
            </div>
          </div>

          {view === "list" ? (
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-10">
                      <span className="sr-only">Seç</span>
                    </TableHead>
                    <TableHead>Ad</TableHead>
                    <TableHead className="w-24">Tür</TableHead>
                    <TableHead className="w-24">Boyut</TableHead>
                    <TableHead className="w-28 text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((f) => {
                    const entry = f as UploadEntry
                    const name = getName(entry)
                    const type = getType(entry)
                    const size = getSize(entry)
                    const url = getPreviewUrl(entry)
                    const isSelected = selected.has(entry.id)
                    const percentOfMax = Math.min(100, Math.round((size / maxSize) * 100))

                    return (
                      <TableRow
                        key={entry.id}
                        data-selected={isSelected || undefined}
                        className={isSelected ? "bg-primary/5" : ""}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleOne(entry.id)}
                            className="h-4 w-4 rounded border-input"
                            aria-label={`${name} seç`}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getFileIcon(entry)}
                            <span className="truncate max-w-[200px]">{name}</span>
                          </div>
                          <div className="mt-1 h-1 w-24 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-primary/40"
                              style={{ width: `${percentOfMax}%` }}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {niceSubtype(type)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{formatBytes(size)}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => url && window.open(url, "_blank", "noopener,noreferrer")}
                              disabled={!url}
                              title="Önizle"
                            >
                              <ExternalLinkIcon className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => downloadOne(entry)}
                              disabled={!url}
                              title="İndir"
                            >
                              <DownloadIcon className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => copyLink(entry)}
                              disabled={!url}
                              title="Linki kopyala"
                            >
                              {copied === entry.id ? (
                                <CheckIcon className="h-3.5 w-3.5 text-green-500" />
                              ) : (
                                <CopyIcon className="h-3.5 w-3.5" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => removeFile(entry.id)}
                              disabled={disabled}
                              title="Sil"
                            >
                              <Trash2Icon className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((f) => {
                const entry = f as UploadEntry
                const name = getName(entry)
                const type = getType(entry)
                const size = getSize(entry)
                const url = getPreviewUrl(entry)
                const isImage = type.startsWith("image/")
                const isSelected = selected.has(entry.id)

                return (
                  <div
                    key={entry.id}
                    data-selected={isSelected || undefined}
                    className={`group relative rounded-lg border p-2 transition-colors hover:border-primary/50 ${
                      isSelected ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <div className="absolute left-2 top-2 z-10">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOne(entry.id)}
                        className="h-4 w-4 rounded border-input bg-background"
                        aria-label={`${name} seç`}
                      />
                    </div>

                    <div className="flex aspect-square items-center justify-center rounded bg-muted/50">
                      {isImage && url ? (
                        <img
                          src={url}
                          alt={name}
                          className="h-full w-full rounded object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-muted-foreground">
                          {getFileIcon(entry)}
                        </div>
                      )}
                    </div>

                    <div className="mt-2 space-y-1">
                      <p className="truncate text-xs font-medium" title={name}>
                        {name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {niceSubtype(type)} · {formatBytes(size)}
                      </p>

                      <div className="flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => url && window.open(url, "_blank", "noopener,noreferrer")}
                          disabled={!url}
                          title="Aç"
                        >
                          <ExternalLinkIcon className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => downloadOne(entry)}
                          disabled={!url}
                          title="İndir"
                        >
                          <DownloadIcon className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyLink(entry)}
                          disabled={!url}
                          title="Linki kopyala"
                        >
                          {copied === entry.id ? (
                            <CheckIcon className="h-3 w-3 text-green-500" />
                          ) : (
                            <CopyIcon className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive hover:text-destructive"
                          onClick={() => removeFile(entry.id)}
                          disabled={disabled}
                          title="Sil"
                        >
                          <Trash2Icon className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-dashed py-8 text-center">
          <p className="text-sm text-muted-foreground">
            {files.length === 0 ? "Henüz dosya yok. Yukarıdan dosya ekleyin." : "Aramanızla eşleşen dosya yok."}
          </p>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircleIcon className="h-4 w-4 shrink-0" />
          {errors[0]}
        </div>
      )}
    </div>
  )
}

export default CaseFileUpload
