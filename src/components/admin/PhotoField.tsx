'use client'
import Image from 'next/image'
import { useRef, useState, type ReactNode } from 'react'
import { imageSrc, photo } from '@/lib/images'
import { isImageFile, prepareImage, uploadToCloudinary } from '@/lib/client/upload'
import type { WorkImage } from '@/lib/schema'
import { signUpload } from '@/lib/server/actions/admin'
import { both, Problem, tx, useAdmin, useRunAction } from './ui'

export function PhotoField({
  image,
  nameHint,
  onImage,
  onBusy,
}: {
  image: WorkImage | null
  nameHint: string
  onImage: (img: WorkImage | null) => void
  /** While a photo is on its way, the editor must not save or close without asking. */
  onBusy: (busy: boolean) => void
}) {
  const { t } = useAdmin()
  const run = useRunAction()
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<ReactNode>('')

  const pick = async (file: File | undefined) => {
    if (!file) return
    setError('')
    if (!isImageFile(file)) return setError(t.form.errors.fileType)
    setProgress(0)
    onBusy(true)
    try {
      const blob = await prepareImage(file)
      const signed = await run(() => signUpload(nameHint), { success: false, refresh: false, quiet: true })
      if (!signed.ok) {
        setError(signed.error === 'upload-not-configured' ? t.form.errors.uploadSetup : signed.error === 'auth' ? <Problem error="auth" /> : t.form.errors.upload)
        return
      }
      const uploaded = await uploadToCloudinary(blob, signed.data, setProgress)
      onImage({ publicId: uploaded.public_id, version: uploaded.version, width: uploaded.width, height: uploaded.height })
    } catch {
      setError(t.form.errors.upload)
    } finally {
      setProgress(null)
      onBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className="photo">
      {image && (
        <Image className="whole" src={imageSrc(photo(image))} alt="" width={photo(image).width} height={photo(image).height} sizes="(max-width: 480px) 92vw, 420px" />
      )}
      {progress !== null && (
        <div>
          <p className="hint" aria-live="polite">
            {tx.form.photoUploading} {Math.round(progress * 100)}%
          </p>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={t.form.photoUploading}>
            <i style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      )}
      <div className="pactions">
        <input ref={input} type="file" accept="image/*,.heic,.heif" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="b alt small" onClick={() => input.current?.click()} aria-disabled={progress !== null}>
          {both((t) => (image ? t.form.photoReplace : t.form.photoAdd), 'camera')}
        </button>
        {image && (
          <button type="button" className="b danger alt small" onClick={() => onImage(null)} aria-disabled={progress !== null}>
            {tx.form.photoRemove}
          </button>
        )}
      </div>
      {error && (
        <p className="ferr" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
