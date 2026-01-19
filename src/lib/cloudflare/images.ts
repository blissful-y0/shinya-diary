/**
 * Cloudflare Images API 클라이언트
 * 이미지 업로드 및 URL 생성 담당
 */

interface UploadResult {
  success: boolean
  imageId?: string
  imageUrl?: string
  error?: string
}

interface CloudflareUploadResponse {
  success: boolean
  result?: {
    id: string
    filename: string
    uploaded: string
    requireSignedURLs: boolean
    variants: string[]
  }
  errors?: { code: number; message: string }[]
}

/**
 * Cloudflare Images에 이미지 업로드
 * @param file 업로드할 파일
 * @returns 업로드 결과 (이미지 ID, URL 포함)
 */
export async function uploadImage(file: File): Promise<UploadResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN

  if (!accountId || !apiToken) {
    return {
      success: false,
      error: 'Cloudflare 설정이 누락되었습니다',
    }
  }

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
        body: formData,
      }
    )

    const data: CloudflareUploadResponse = await response.json()

    if (!data.success || !data.result) {
      return {
        success: false,
        error: data.errors?.[0]?.message ?? '이미지 업로드 실패',
      }
    }

    return {
      success: true,
      imageId: data.result.id,
      imageUrl: data.result.variants[0],
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '알 수 없는 오류',
    }
  }
}

/**
 * Cloudflare Images에서 이미지 삭제
 * @param imageId 삭제할 이미지 ID
 */
export async function deleteImage(imageId: string): Promise<boolean> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN

  if (!accountId || !apiToken) {
    return false
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1/${imageId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      }
    )

    const data = await response.json()
    return data.success
  } catch {
    return false
  }
}

/**
 * 이미지 URL 생성 (variant 지정 가능)
 * @param imageId Cloudflare 이미지 ID
 * @param variant 이미지 variant (thumbnail, public, original 등)
 */
export function getImageUrl(
  imageId: string,
  variant: 'thumbnail' | 'public' | 'original' = 'public'
): string {
  const accountHash = process.env.CLOUDFLARE_IMAGES_ACCOUNT_HASH

  if (!accountHash) {
    return ''
  }

  return `https://imagedelivery.net/${accountHash}/${imageId}/${variant}`
}
