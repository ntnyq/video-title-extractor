import type { RefObject } from 'react'
import type { tabs } from '../constants/board'
import type { Board } from '../hooks/useBoard'

/**
 * Pages accessible from the header.
 */
export type Tab = (typeof tabs)[number]

/**
 * State and form references shared by the workspace and draft dialog.
 */
export interface PanelProps {
  board: Board
  form: RefObject<HTMLFormElement | null>
}
