/**
 * Deletion request. A null post body clears all records.
 */
export interface Confirmation {
  text: string | null
  confirm: () => void
}
