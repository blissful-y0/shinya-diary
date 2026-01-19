import { z } from 'zod'

/**
 * 그룹 생성 스키마
 */
export const createGroupSchema = z.object({
  name: z
    .string()
    .min(1, '그룹 이름을 입력해주세요')
    .max(100, '그룹 이름은 100자 이내로 입력해주세요'),
  description: z
    .string()
    .max(500, '그룹 설명은 500자 이내로 입력해주세요')
    .optional(),
  profileName: z
    .string()
    .min(1, '닉네임을 입력해주세요')
    .max(50, '닉네임은 50자 이내로 입력해주세요'),
})

export type CreateGroupInput = z.infer<typeof createGroupSchema>

/**
 * 그룹 수정 스키마
 */
export const updateGroupSchema = z.object({
  name: z
    .string()
    .min(1, '그룹 이름을 입력해주세요')
    .max(100, '그룹 이름은 100자 이내로 입력해주세요')
    .optional(),
  description: z
    .string()
    .max(500, '그룹 설명은 500자 이내로 입력해주세요')
    .optional(),
})

export type UpdateGroupInput = z.infer<typeof updateGroupSchema>

/**
 * 그룹 가입 스키마
 */
export const joinGroupSchema = z.object({
  inviteCode: z.string().length(8, '올바른 초대 코드를 입력해주세요'),
  profileName: z
    .string()
    .min(1, '닉네임을 입력해주세요')
    .max(50, '닉네임은 50자 이내로 입력해주세요'),
})

export type JoinGroupInput = z.infer<typeof joinGroupSchema>

/**
 * 프로필 수정 스키마
 */
export const updateMemberProfileSchema = z.object({
  profileName: z
    .string()
    .min(1, '닉네임을 입력해주세요')
    .max(50, '닉네임은 50자 이내로 입력해주세요')
    .optional(),
  profileImageUrl: z.string().url('올바른 URL을 입력해주세요').optional(),
})

export type UpdateMemberProfileInput = z.infer<typeof updateMemberProfileSchema>
