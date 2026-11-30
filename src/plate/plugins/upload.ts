import { createPlatePlugin } from '../core/create-plugin'
import type { PlatePlugin } from '../core/types'
import { KEYS } from './keys'

export interface UploadResult {
  url: string
  name: string
  size: number
  type: string
}

export type UploadHandler = (file: File) => Promise<UploadResult>

const MAX_INLINE_SIZE = 5 * 1024 * 1024

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Local mock uploader. Small files become data URLs (so exported JSON keeps
 * working after a reload), large files fall back to object URLs.
 * Replace it with a real uploader through the `upload` plugin option:
 *
 *   UploadPlugin.configure({ options: { upload: myUploader } })
 */
export const mockUpload: UploadHandler = async (file) => {
  await sleep(300 + Math.random() * 400)

  const url = file.size <= MAX_INLINE_SIZE ? await readAsDataUrl(file) : URL.createObjectURL(file)

  return { url, name: file.name, size: file.size, type: file.type }
}

export const UploadPlugin: PlatePlugin = createPlatePlugin({
  key: KEYS.upload,
  options: {
    upload: mockUpload as UploadHandler,
    /** Max file size in bytes, `0` disables the check. */
    maxSize: 50 * 1024 * 1024,
  },
}).extendApi(({ editor }) => ({
  upload: {
    file: async (file: File): Promise<UploadResult> => {
      const maxSize = editor.getOption(KEYS.upload, 'maxSize') as number
      if (maxSize && file.size > maxSize) {
        throw new Error(`File is too large (max ${Math.round(maxSize / 1024 / 1024)}MB)`)
      }

      const upload = (editor.getOption(KEYS.upload, 'upload') as UploadHandler) ?? mockUpload
      return upload(file)
    },
  },
})) as PlatePlugin
