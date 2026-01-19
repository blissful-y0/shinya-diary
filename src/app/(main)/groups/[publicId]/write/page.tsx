'use client'

import { useState, useRef, useCallback } from 'react'
import { use } from 'react'
import { useRouter } from 'next/navigation'
import { X, ImagePlus } from 'lucide-react'
import { Header, PageContainer } from '@/components/common'
import { Button, Textarea, Spinner } from '@/components/ui'
import { useGroup } from '@/hooks/useGroups'
import { cn } from '@/lib/utils'
import { useCreateDiary, useUploadImage } from '@/hooks/useDiaries'

interface PageProps {
  params: Promise<{ publicId: string }>
}

// 최대 이미지 개수
const MAX_IMAGES = 5

/**
 * 일기 작성 페이지
 */
export default function WriteDiaryPage({ params }: PageProps) {
  const { publicId } = use(params)
  const router = useRouter()

  const { data: group, isLoading: groupLoading } = useGroup(publicId)
  const createDiary = useCreateDiary()
  const uploadImage = useUploadImage()

  const [content, setContent] = useState('')
  const [images, setImages] = useState<{ id: string; url: string }[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 이미지 선택 핸들러
  const handleImageSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (!files || files.length === 0) return

      // 최대 개수 체크
      const remainingSlots = MAX_IMAGES - images.length
      if (remainingSlots <= 0) {
        alert(`이미지는 최대 ${MAX_IMAGES}장까지 첨부할 수 있어요`)
        return
      }

      const filesToUpload = Array.from(files).slice(0, remainingSlots)

      setIsUploading(true)
      try {
        for (const file of filesToUpload) {
          // 파일 크기 체크 (5MB)
          if (file.size > 5 * 1024 * 1024) {
            alert('이미지 파일은 5MB 이하만 업로드할 수 있어요')
            continue
          }

          // 파일 타입 체크
          if (!file.type.startsWith('image/')) {
            alert('이미지 파일만 업로드할 수 있어요')
            continue
          }

          const result = await uploadImage.mutateAsync(file)
          setImages((prev) => [...prev, { id: result.id, url: result.url }])
        }
      } catch (error) {
        alert(error instanceof Error ? error.message : '이미지 업로드에 실패했어요')
      } finally {
        setIsUploading(false)
        // input 초기화
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    },
    [images.length, uploadImage]
  )

  // 이미지 삭제 핸들러
  const handleRemoveImage = useCallback((imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
  }, [])

  // 일기 작성 핸들러
  const handleSubmit = async () => {
    if (!group) return

    const trimmedContent = content.trim()
    if (!trimmedContent) {
      alert('일기 내용을 입력해주세요')
      return
    }

    if (trimmedContent.length < 10) {
      alert('일기는 10자 이상 작성해주세요')
      return
    }

    try {
      await createDiary.mutateAsync({
        groupId: group.id,
        content: trimmedContent,
        imageUrls: images.map((img) => img.url),
      })

      router.push(`/groups/${publicId}`)
    } catch (error) {
      alert(error instanceof Error ? error.message : '일기 작성에 실패했어요')
    }
  }

  // 작성 가능 여부
  const canSubmit = content.trim().length >= 10 && !createDiary.isPending

  if (groupLoading) {
    return (
      <>
        <Header showBack onBack={() => router.back()} />
        <PageContainer>
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        </PageContainer>
      </>
    )
  }

  if (!group) {
    router.replace('/groups')
    return null
  }

  return (
    <>
      <Header
        title="일기 쓰기"
        showBack
        onBack={() => router.back()}
        rightAction={
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="font-semibold text-black disabled:text-gray-300"
          >
            {createDiary.isPending ? '저장 중...' : '완료'}
          </Button>
        }
      />

      <PageContainer className="pb-20">
        {/* 그룹 정보 */}
        <div className="border-b border-gray-100 py-3">
          <p className="text-sm text-gray-500">
            <span className="font-medium text-black">{group.name}</span>에 일기를 작성합니다
          </p>
        </div>

        {/* 텍스트 입력 */}
        <div className="py-4">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="오늘 하루는 어땠나요?"
            className="min-h-[200px] border-none p-0 focus:ring-0"
            maxLength={2000}
          />
          <p className="mt-2 text-right text-xs text-gray-400">
            {content.length} / 2000
          </p>
        </div>

        {/* 이미지 미리보기 */}
        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pb-4">
            {images.map((image) => (
              <div key={image.id} className="relative aspect-square">
                <img
                  src={image.url}
                  alt="업로드된 이미지"
                  className="h-full w-full rounded-lg object-cover"
                />
                <button
                  onClick={() => handleRemoveImage(image.id)}
                  className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black text-white"
                  aria-label="이미지 삭제"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 이미지 업로드 버튼 */}
        <div className="border-t border-gray-100 pt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageSelect}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className={cn(
              'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50 transition-colors',
              (isUploading || images.length >= MAX_IMAGES) && 'pointer-events-none opacity-50'
            )}
          >
            {isUploading ? (
              <>
                <Spinner size="sm" />
                업로드 중...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                이미지 추가 ({images.length}/{MAX_IMAGES})
              </>
            )}
          </label>
        </div>
      </PageContainer>
    </>
  )
}
