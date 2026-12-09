import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ImageSlot } from './ImageSlot'

describe('ImageSlot', () => {
  it('shows the waiting text it is given when there is no src', () => {
    render(<ImageSlot alt="หน้าจอ" waiting="รอรูปจริง" />)
    expect(screen.getByText(/รอรูปจริง/)).toBeInTheDocument()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('shows the image when a src is given', () => {
    render(<ImageSlot src="images/a.jpg" alt="หน้าจอ" waiting="รอรูปจริง" />)
    expect(screen.getByAltText('หน้าจอ')).toHaveAttribute('src', 'images/a.jpg')
  })

  it('swaps a missing file for the waiting box instead of a broken image', () => {
    render(<ImageSlot src="images/missing.jpg" alt="หน้าจอ" waiting="Photo coming soon" />)
    fireEvent.error(screen.getByAltText('หน้าจอ'))
    expect(screen.queryByAltText('หน้าจอ')).toBeNull()
    expect(screen.getByText('Photo coming soon')).toBeInTheDocument()
  })
})
