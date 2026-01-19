/**
 * 일기 작성 페이지
 */
'use client'

import { useState, useRef, useCallback, use } from 'react'
import { useRouter } from 'next/navigation'
import styled from 'styled-components'
import { X, ImagePlus, ChevronLeft } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, HeaderLeft, HeaderRight, BackButton, Content } from '@/components/layout'
import { Button, Textarea, Spinner } from '@/components/ui'
import { useGroup } from '@/hooks/useGroups'
import { useCreateDiary, useUploadImage } from '@/hooks/useDiaries'

interface PageProps {
  params: Promise<{ publicId: string }>
}

const MAX_IMAGES = 5

const GroupInfo = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[100]};
  padding: ${theme.spacing[3]} 0;
`

const GroupInfoText = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};

  span {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.black};
  }
`

const TextareaWrapper = styled.div`
  padding: ${theme.spacing[4]} 0;
`

const CharCount = styled.p`
  text-align: right;
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[400]};
  margin-top: ${theme.spacing[2]};
`

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${theme.spacing[2]};
  padding-bottom: ${theme.spacing[4]};
`

const ImageItem = styled.div`
  position: relative;
  aspect-ratio: 1;
`

const ImagePreview = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: ${theme.borderRadius.lg};
`

const RemoveImageButton = styled.button`
  position: absolute;
  top: -4px;
  right: -4px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${theme.colors.black};
  color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.full};
`

const UploadSection = styled.div`
  border-top: 1px solid ${theme.colors.gray[100]};
  padding-top: ${theme.spacing[4]};
`

const UploadLabel = styled.label<{ $disabled: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing[2]};
  padding: ${theme.spacing[2]} ${theme.spacing[3]};
  border: 1px solid ${theme.colors.gray[300]};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: background-color ${theme.transitions.fast};
  opacity: ${(props) => (props.$disabled ? 0.5 : 1)};
  pointer-events: ${(props) => (props.$disabled ? 'none' : 'auto')};

  &:hover {
    background-color: ${theme.colors.gray[50]};
  }
`

const HiddenInput = styled.input`
  display: none;
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[10]} 0;
`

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

  const handleImageSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (!files || files.length === 0) return

      const remainingSlots = MAX_IMAGES - images.length
      if (remainingSlots <= 0) {
        alert(`이미지는 최대 ${MAX_IMAGES}장까지 첨부할 수 있어요`)
        return
      }

      const filesToUpload = Array.from(files).slice(0, remainingSlots)

      setIsUploading(true)
      try {
        for (const file of filesToUpload) {
          if (file.size > 5 * 1024 * 1024) {
            alert('이미지 파일은 5MB 이하만 업로드할 수 있어요')
            continue
          }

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
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    },
    [images.length, uploadImage]
  )

  const handleRemoveImage = useCallback((imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
  }, [])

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

  const canSubmit = content.trim().length >= 10 && !createDiary.isPending

  if (groupLoading) {
    return (
      <>
        <Header>
          <HeaderLeft>
            <BackButton onClick={() => router.back()}>
              <ChevronLeft size={24} />
            </BackButton>
          </HeaderLeft>
        </Header>
        <Content>
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        </Content>
      </>
    )
  }

  if (!group) {
    router.replace('/groups')
    return null
  }

  return (
    <>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => router.back()}>
            <ChevronLeft size={24} />
          </BackButton>
          <HeaderTitle>일기 쓰기</HeaderTitle>
        </HeaderLeft>
        <HeaderRight>
          <Button variant="ghost" size="sm" onClick={handleSubmit} disabled={!canSubmit}>
            {createDiary.isPending ? '저장 중...' : '완료'}
          </Button>
        </HeaderRight>
      </Header>

      <Content $hasBottomNav>
        <GroupInfo>
          <GroupInfoText>
            <span>{group.name}</span>에 일기를 작성합니다
          </GroupInfoText>
        </GroupInfo>

        <TextareaWrapper>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="오늘 하루는 어땠나요?"
            maxLength={2000}
            style={{ minHeight: '200px', border: 'none', padding: 0 }}
          />
          <CharCount>{content.length} / 2000</CharCount>
        </TextareaWrapper>

        {images.length > 0 && (
          <ImageGrid>
            {images.map((image) => (
              <ImageItem key={image.id}>
                <ImagePreview src={image.url} alt="업로드된 이미지" />
                <RemoveImageButton onClick={() => handleRemoveImage(image.id)} aria-label="이미지 삭제">
                  <X size={14} />
                </RemoveImageButton>
              </ImageItem>
            ))}
          </ImageGrid>
        )}

        <UploadSection>
          <HiddenInput
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageSelect}
            id="image-upload"
          />
          <UploadLabel htmlFor="image-upload" $disabled={isUploading || images.length >= MAX_IMAGES}>
            {isUploading ? (
              <>
                <Spinner size={16} />
                업로드 중...
              </>
            ) : (
              <>
                <ImagePlus size={16} />
                이미지 추가 ({images.length}/{MAX_IMAGES})
              </>
            )}
          </UploadLabel>
        </UploadSection>
      </Content>
    </>
  )
}
