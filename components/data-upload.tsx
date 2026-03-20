'use client'

import { useState } from 'react'
import { Upload, File, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { api } from '@/lib/api'
import { toast } from 'sonner'

export function DataUpload({ caseId, onUploadSuccess }: { caseId: string | number, onUploadSuccess?: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setStatus('idle')
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setStatus('uploading')
    try {
      const result = await api.uploadFile(caseId, file)
      setStatus('success')
      toast.success('File uploaded and processed successfully')
      if (onUploadSuccess) onUploadSuccess()
    } catch (error) {
      console.error('Upload error:', error)
      setStatus('error')
      toast.error('Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card className="p-6 border-dashed border-2 border-border bg-muted/30">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-primary/10 rounded-full">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground">Upload Forensic Data</h3>
          <p className="text-sm text-muted-foreground mt-1">CDR, IPDR, or Tower Dump (CSV/Excel)</p>
        </div>
        
        <div className="w-full max-w-xs">
          <input
            type="file"
            id="file-upload"
            className="hidden"
            onChange={handleFileChange}
            accept=".csv,.xlsx,.xls"
          />
          <label
            htmlFor="file-upload"
            className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg bg-background hover:bg-muted cursor-pointer transition-colors"
          >
            <File className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium truncate">
              {file ? file.name : 'Select file'}
            </span>
          </label>
        </div>

        {file && (
          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full max-w-xs gap-2"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Uploaded
              </>
            ) : (
              'Start Upload'
            )}
          </Button>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 text-destructive text-sm font-medium">
            <AlertCircle className="w-4 h-4" />
            Upload failed. Try again.
          </div>
        )}
      </div>
    </Card>
  )
}
