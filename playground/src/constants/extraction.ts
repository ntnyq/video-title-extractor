import { VIDEO_TITLE_FALLBACK_REASONS } from 'video-title-extractor'
import type { VideoTitleFallbackReason } from 'video-title-extractor'
import {
  MAX_POST_LENGTH,
  MAX_SERIES_LENGTH,
  MIN_CONFIDENCE,
} from '../../../src/constants/config'

/**
 * Messages for each extraction fallback reason.
 */
export const reasons: Record<VideoTitleFallbackReason, string> = {
  [VIDEO_TITLE_FALLBACK_REASONS.invalidMediaCount]: '视频数量须为正整数',
  [VIDEO_TITLE_FALLBACK_REASONS.multipleMedia]: '帖子包含多个视频',
  [VIDEO_TITLE_FALLBACK_REASONS.postTooLong]: '正文超过长度上限',
  [VIDEO_TITLE_FALLBACK_REASONS.noCandidate]:
    '未生成有效候选，可能缺少剧名或编号冲突',
  [VIDEO_TITLE_FALLBACK_REASONS.lowConfidence]:
    '候选分数低于阈值或未超过回退项',
  [VIDEO_TITLE_FALLBACK_REASONS.ambiguous]: '最高分并列或候选分差过小',
  [VIDEO_TITLE_FALLBACK_REASONS.seriesTooShort]: '剧名短于长度下限',
  [VIDEO_TITLE_FALLBACK_REASONS.seriesTooLong]: '剧名超过长度上限',
  [VIDEO_TITLE_FALLBACK_REASONS.seriesNotIncluded]: '剧名不在允许名单中',
  [VIDEO_TITLE_FALLBACK_REASONS.seriesExcluded]: '剧名在排除名单中',
  [VIDEO_TITLE_FALLBACK_REASONS.missingEpisode]: '未识别出集数',
  [VIDEO_TITLE_FALLBACK_REASONS.missingSeason]: '未识别出季数',
  [VIDEO_TITLE_FALLBACK_REASONS.episodeRange]: '当前配置不允许连续多集',
  [VIDEO_TITLE_FALLBACK_REASONS.episodeOutOfBounds]: '集数超出指定范围',
  [VIDEO_TITLE_FALLBACK_REASONS.part]: '当前配置不允许分段',
  [VIDEO_TITLE_FALLBACK_REASONS.rejected]: '自定义采纳规则拒绝了剧名',
}

/**
 * Initial settings with numeric inputs stored as strings.
 */
export const initialSettings = {
  minConfidence: String(MIN_CONFIDENCE),
  minConfidenceGap: '0',
  mediaCount: '1',
  maxPostLength: String(MAX_POST_LENGTH),
  minSeriesLength: '',
  maxSeriesLength: String(MAX_SERIES_LENGTH),
  minEpisode: '',
  maxEpisode: '',
  allowMultipleMedia: false,
  requireEpisode: false,
  requireSeason: false,
  allowEpisodeRange: true,
  allowPart: true,
  includeSeries: '',
  excludeSeries: '',
  prefix: '',
  keyword: '',
}
