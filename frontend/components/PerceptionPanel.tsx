'use client'

import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2, Sparkles, Zap, TrendingUp } from 'lucide-react'

interface PerceptionPanelProps {
  platformType: string
}

export default function PerceptionPanel({ platformType }: PerceptionPanelProps) {
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setProcessing(true)
    setError(null)
    setResult(null)

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    try {
      // Convert image to base64
      const base64Reader = new FileReader()
      base64Reader.onloadend = async () => {
        const base64Image = base64Reader.result as string
        const base64Data = base64Image.split(',')[1]

        try {
          const response = await axios.post('http://localhost:8000/api/perception/process', {
            image_data: base64Data,
            platform_type: platformType
          })

          setResult(response.data)
        } catch (err: any) {
          setError(err.response?.data?.error || err.message || 'Failed to process image')
        } finally {
          setProcessing(false)
        }
      }
      base64Reader.readAsDataURL(file)
    } catch (err: any) {
      setError('Failed to read image file')
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">3D Perception</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            VGGT/MapAnything with Co-Me acceleration
          </p>
        </div>
      </div>
      
      {/* Image Upload */}
      <div className="space-y-4">
        <div
          onClick={() => !processing && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
            processing 
              ? 'border-slate-600 bg-slate-900/30 cursor-wait' 
              : preview
              ? 'border-blue-500/50 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 hover:border-blue-500 hover:from-blue-500/20 hover:to-cyan-500/20'
              : 'border-slate-600 bg-slate-900/30 hover:border-blue-500/50 hover:bg-slate-900/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={processing}
          />
          {preview ? (
            <div className="space-y-4">
              <div className="relative mx-auto max-w-full">
                <img src={preview} alt="Preview" className="max-w-full h-48 object-contain mx-auto rounded-xl shadow-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent rounded-xl"></div>
              </div>
              <p className="text-slate-400 text-sm font-medium">Click to change image</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto border border-blue-500/30">
                <ImageIcon className="w-10 h-10 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-bold text-lg">Upload Image</p>
                <p className="text-slate-400 text-sm mt-1">PNG, JPG, or JPEG up to 10MB</p>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <Upload className="w-4 h-4" />
                <span>Drag & drop or click to browse</span>
              </div>
            </div>
          )}
        </div>

        {processing && (
          <div className="flex items-center justify-center gap-3 p-5 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl border border-blue-500/30">
            <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
            <div>
              <p className="text-blue-400 font-semibold">Processing image...</p>
              <p className="text-blue-300/70 text-xs mt-0.5">Analyzing with VGGT/MapAnything</p>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 p-6 bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 rounded-2xl border border-green-500/30 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-500/20 rounded-xl">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Processing Complete</h3>
              <p className="text-green-300/70 text-xs">Co-Me token merging successful</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <div className="text-slate-400 text-xs font-medium">Original Tokens</div>
              </div>
              <div className="text-3xl font-black text-white">{result.original_token_count}</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <div className="text-slate-400 text-xs font-medium">Merged Tokens</div>
              </div>
              <div className="text-3xl font-black text-white">{result.merged_token_count}</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <div className="text-slate-400 text-xs font-medium">Speedup</div>
              </div>
              <div className="text-3xl font-black text-green-400">{result.speedup.toFixed(2)}x</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <div className="text-slate-400 text-xs font-medium">Latency</div>
              </div>
              <div className="text-3xl font-black text-white">{result.latency_ms.toFixed(2)} ms</div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/50">
            <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
              <span className="text-slate-300 text-sm font-medium">High Uncertainty Regions:</span>
              <span className="text-yellow-400 font-black text-lg">
                {result.uncertainty_map?.high_uncertainty_regions?.length || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-4 p-5 bg-red-500/20 border border-red-500/30 rounded-2xl">
          <div className="p-2 bg-red-500/20 rounded-xl flex-shrink-0">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <p className="text-red-400 font-bold mb-1">Processing Error</p>
            <p className="text-red-300/80 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-5 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl">
        <div className="flex items-start gap-3">
          <div className="p-1.5 bg-blue-500/20 rounded-lg">
            <Sparkles className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xs text-blue-200/90 leading-relaxed">
            <strong className="text-blue-100">VGGT/MapAnything</strong> processes images through <strong className="text-blue-100">Co-Me token merging</strong>.
            High-uncertainty regions are preserved for detailed analysis, ensuring safety-critical areas receive full attention.
          </p>
        </div>
      </div>
    </div>
  )
}
