import { z } from 'zod'

/**
 * 일기 작성 스키마
 */
export const createDiarySchema = z.object({
  groupId: z.string().uuid('유효하지 않은 그룹입니다'),
  content: z
    .string()
    .min(1, '일기 내용을 입력해주세요')
    .max(5000, '일기는 5000자 이내로 작성해주세요'),
  imageIds: z.array(z.string()).max(10, '이미지는 최대 10개까지 첨부할 수 있습니다').optional(),
})

export type CreateDiaryInput = z.infer<typeof createDiarySchema>

/**
 * 일기 수정 스키마
 */
export const updateDiarySchema = z.object({
  content: z
    .string()
    .min(1, '일기 내용을 입력해주세요')
    .max(5000, '일기는 5000자 이내로 작성해주세요')
    .optional(),
  imageIds: z.array(z.string()).max(10).optional(),
})

export type UpdateDiaryInput = z.infer<typeof updateDiarySchema>

/**
 * 댓글 작성 스키마
 */
export const createCommentSchema = z.object({
  diaryId: z.string().uuid('유효하지 않은 일기입니다'),
  content: z
    .string()
    .min(1, '댓글 내용을 입력해주세요')
    .max(500, '댓글은 500자 이내로 작성해주세요'),
})

export type CreateCommentInput = z.infer<typeof createCommentSchema>
